import asyncio
import json
import uuid
from datetime import datetime
from fastapi import (
    FastAPI,
    WebSocket,
    WebSocketDisconnect,
    UploadFile,
    File,
    HTTPException,
    Query,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import numpy as np
import logging

from config import settings
from database import (
    init_db,
    create_session,
    update_session_status,
    log_event,
    save_output_settings,
)
from seed_vc_service import SeedVCService, RTAudioBuffer
from audio_processor import AudioProcessor, VoicePresets
import psutil
import time

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize app
app = FastAPI(
    title="Deepfake Studio API",
    description="Real-time voice and video transformation for streaming",
    version="1.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global services
voice_service = None
active_sessions = {}
process_start_time = time.time()


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    global voice_service

    logger.info("Starting Deepfake Studio API")

    # Initialize database
    init_db()
    logger.info("Database initialized")

    # Initialize voice service
    voice_service = SeedVCService()
    await voice_service.initialize()
    logger.info("Voice service initialized")


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    logger.info("Shutting down Deepfake Studio API")

    # Close all active sessions
    for session_id in list(active_sessions.keys()):
        if active_sessions[session_id]:
            update_session_status(session_id, "ended")
            log_event(session_id, "session_ended_by_shutdown")

    logger.info("Shutdown complete")


# ============== REST Endpoints ==============


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    try:
        # Check GPU availability
        gpu_available = settings.GPU_ENABLED
        gpu_memory = 0

        if gpu_available:
            import torch

            try:
                gpu_memory = torch.cuda.get_device_properties(0).total_memory / (
                    1024**3
                )
            except:
                gpu_available = False

        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "uptime_seconds": time.time() - process_start_time,
            "gpu_enabled": gpu_available,
            "gpu_memory_gb": gpu_memory,
            "active_sessions": len(active_sessions),
        }
    except Exception as e:
        logger.error(f"Health check error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/voice-presets")
async def get_voice_presets():
    """Get available voice presets."""
    try:
        return {
            "presets": VoicePresets.list_presets(),
            "descriptions": {
                name: preset["description"]
                for name, preset in VoicePresets.list_presets().items()
            },
        }
    except Exception as e:
        logger.error(f"Error getting presets: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/start")
async def start_session(
    user_id: str = Query("anonymous"), preset: str = Query("american")
):
    """Start a new conversion session."""
    try:
        # Check concurrent session limit
        if len(active_sessions) >= settings.MAX_CONCURRENT_SESSIONS:
            raise HTTPException(
                status_code=429,
                detail=f"Maximum concurrent sessions ({settings.MAX_CONCURRENT_SESSIONS}) reached",
            )

        # Create session
        session_id = str(uuid.uuid4())

        create_session(user_id, session_id, voice_preset=preset, accent_preset=preset)
        update_session_status(session_id, "started")

        active_sessions[session_id] = {
            "user_id": user_id,
            "created_at": datetime.utcnow(),
            "status": "started",
            "preset": preset,
        }

        log_event(session_id, "session_started", {"user_id": user_id, "preset": preset})

        logger.info(f"Session started: {session_id}")

        return {
            "session_id": session_id,
            "user_id": user_id,
            "preset": preset,
            "status": "started",
            "created_at": datetime.utcnow().isoformat(),
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/{session_id}/end")
async def end_session(session_id: str):
    """End a session."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        update_session_status(session_id, "ended")
        log_event(session_id, "session_ended_by_user")

        del active_sessions[session_id]

        logger.info(f"Session ended: {session_id}")

        return {"status": "ended", "session_id": session_id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error ending session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/{session_id}/reference-audio")
async def upload_reference_audio(session_id: str, file: UploadFile = File(...)):
    """Upload reference audio for voice conversion."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        # Save uploaded file
        file_path = f"{settings.TEMP_DIR}/{session_id}_reference_{int(time.time())}.wav"

        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)

        # Set reference audio in voice service
        preset = active_sessions[session_id].get("preset", "american")
        success = await voice_service.set_reference_audio(file_path, preset)

        if success:
            log_event(session_id, "reference_audio_uploaded", {"file_path": file_path})
            return {"status": "success", "file_path": file_path}
        else:
            raise HTTPException(
                status_code=400, detail="Failed to process reference audio"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading reference audio: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/settings")
async def update_output_settings(session_id: str = Query(...)):
    """Update output window settings."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        # This will receive JSON body
        settings_id = f"{session_id}_output"

        save_output_settings(
            session_id,
            settings_id,
            resolution="1280x704",
            aspect_ratio="16:9",
            clean_mode=False,
            borderless=False,
            always_on_top=False,
            watermark_enabled=True,
            watermark_opacity=0.8,
            background_mode="blur",
        )

        return {"status": "success", "settings_id": settings_id}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating output settings: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/{session_id}/character")
async def set_character_image(session_id: str, file: UploadFile = File(...)):
    """Upload character reference image for Lucy 2 transformation."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        file_path = f"{settings.TEMP_DIR}/{session_id}_character.jpg"
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)

        log_event(session_id, "character_image_uploaded", {"file_path": file_path})
        return {"status": "success", "image_path": file_path}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading character image: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/session/{session_id}/prompt")
async def update_transformation_prompt(session_id: str, data: dict):
    """Update Lucy 2 transformation prompt dynamically."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        prompt = data.get("prompt", "")
        active_sessions[session_id]["prompt"] = prompt

        log_event(session_id, "prompt_updated", {"prompt": prompt})
        return {"status": "success", "prompt": prompt}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating prompt: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/aspect-ratio")
async def set_aspect_ratio(session_id: str = Query(...), ratio: str = Query(...)):
    """Set output aspect ratio."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        valid_ratios = ["16:9", "9:16", "1:1", "4:5"]
        if ratio not in valid_ratios:
            raise HTTPException(status_code=400, detail=f"Invalid ratio: {ratio}")

        active_sessions[session_id]["aspect_ratio"] = ratio
        log_event(session_id, "aspect_ratio_changed", {"ratio": ratio})

        return {"status": "success", "aspect_ratio": ratio}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error setting aspect ratio: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/resolution")
async def set_output_resolution(
    session_id: str = Query(...), resolution: str = Query(...)
):
    """Set output resolution."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        valid_resolutions = ["720p", "1080p"]
        if resolution not in valid_resolutions:
            raise HTTPException(
                status_code=400, detail=f"Invalid resolution: {resolution}"
            )

        active_sessions[session_id]["resolution"] = resolution
        log_event(session_id, "resolution_changed", {"resolution": resolution})

        return {"status": "success", "resolution": resolution}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error setting resolution: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/clean-mode")
async def toggle_clean_mode(session_id: str = Query(...), enabled: bool = Query(...)):
    """Toggle clean output mode (no UI overlays)."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        active_sessions[session_id]["clean_mode"] = enabled
        log_event(session_id, "clean_mode_toggled", {"enabled": enabled})

        return {"status": "success", "clean_mode": enabled}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error toggling clean mode: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/borderless")
async def toggle_borderless(session_id: str = Query(...), enabled: bool = Query(...)):
    """Toggle borderless window mode."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        active_sessions[session_id]["borderless_mode"] = enabled
        log_event(session_id, "borderless_toggled", {"enabled": enabled})

        return {"status": "success", "borderless_mode": enabled}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error toggling borderless mode: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/output/always-on-top")
async def toggle_always_on_top(
    session_id: str = Query(...), enabled: bool = Query(...)
):
    """Toggle always-on-top window mode."""
    try:
        if session_id not in active_sessions:
            raise HTTPException(status_code=404, detail="Session not found")

        active_sessions[session_id]["always_on_top"] = enabled
        log_event(session_id, "always_on_top_toggled", {"enabled": enabled})

        return {"status": "success", "always_on_top": enabled}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error toggling always-on-top: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/prompt-suggestions")
async def get_prompt_suggestions():
    """Get suggested prompts for Lucy 2 transformation."""
    return {
        "suggestions": [
            "Add sunglasses",
            "Remove sunglasses",
            "Change hair color to red",
            "Change hair color to blonde",
            "Smile more",
            "Serious expression",
            "Add facial hair",
            "Remove facial hair",
            "Tilt head left",
            "Tilt head right",
            "Add makeup",
            "Remove makeup",
            "Open eyes wider",
            "Close eyes partially",
        ]
    }


@app.post("/api/consent/agree")
async def consent_agreement(data: dict):
    """Record user consent for deepfake features."""
    try:
        age_confirmed = data.get("age_confirmed", False)
        consent_given = data.get("consent_given", False)

        if not age_confirmed or not consent_given:
            raise HTTPException(
                status_code=400, detail="Consent and age requirements not met"
            )

        log_event(
            "system",
            "consent_recorded",
            {"age": age_confirmed, "consent": consent_given},
        )

        return {"status": "success", "consent_recorded": True}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error recording consent: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/report-misuse")
async def report_misuse(data: dict):
    """Report misuse of the service."""
    try:
        reason = data.get("reason", "")
        description = data.get("description", "")

        log_event(
            "system", "misuse_reported", {"reason": reason, "description": description}
        )

        return {"status": "success", "report_id": str(uuid.uuid4())}
    except Exception as e:
        logger.error(f"Error reporting misuse: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stats")
async def get_stats():
    """Get service statistics."""
    try:
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()

        voice_stats = voice_service.get_stats() if voice_service else {}

        return {
            "cpu_percent": cpu_percent,
            "memory_percent": memory.percent,
            "memory_available_gb": memory.available / (1024**3),
            "voice_service": voice_stats,
            "active_sessions": len(active_sessions),
            "timestamp": datetime.utcnow().isoformat(),
        }
    except Exception as e:
        logger.error(f"Error getting stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============== WebSocket Endpoints ==============


@app.websocket("/ws/convert")
async def websocket_voice_convert(websocket: WebSocket):
    """WebSocket endpoint for real-time voice conversion streaming."""
    await websocket.accept()

    session_id = None
    audio_buffer = None
    audio_processor = AudioProcessor()
    chunk_duration_ms = settings.AUDIO_CHUNK_DURATION_MS

    try:
        logger.info("WebSocket connection established")

        while True:
            # Receive message from client
            data = await websocket.receive_json()

            message_type = data.get("type")

            if message_type == "init":
                # Initialize connection
                session_id = data.get("session_id")

                if session_id not in active_sessions:
                    await websocket.send_json(
                        {"type": "error", "message": "Invalid session"}
                    )
                    break

                audio_buffer = RTAudioBuffer(
                    chunk_duration_ms, settings.AUDIO_SAMPLE_RATE
                )

                await websocket.send_json(
                    {
                        "type": "initialized",
                        "session_id": session_id,
                        "sample_rate": settings.AUDIO_SAMPLE_RATE,
                        "chunk_duration_ms": chunk_duration_ms,
                    }
                )

                log_event(session_id, "websocket_connected")

            elif message_type == "audio":
                # Process audio chunk
                if not session_id or not audio_buffer:
                    continue

                audio_base64 = data.get("audio")
                if not audio_base64:
                    continue

                # Decode audio
                import base64

                audio_bytes = base64.b64decode(audio_base64)
                audio = audio_processor.from_pcm_bytes(audio_bytes)

                # Process with VAD and noise suppression
                processed_audio, energy, has_speech = audio_processor.process_chunk(
                    audio_bytes
                )

                # Convert voice
                converted_audio, latency_ms = await voice_service.convert_chunk(
                    processed_audio
                )

                # Convert back to bytes
                output_bytes = audio_processor.to_pcm_bytes(converted_audio)
                output_base64 = base64.b64encode(output_bytes).decode()

                # Send response
                await websocket.send_json(
                    {
                        "type": "audio",
                        "audio": output_base64,
                        "latency_ms": latency_ms,
                        "energy": float(energy),
                        "has_speech": has_speech,
                        "avg_latency_ms": voice_service.get_average_latency(),
                    }
                )

            elif message_type == "close":
                break

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {session_id}")
        if session_id:
            log_event(session_id, "websocket_disconnected")

    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await websocket.send_json({"type": "error", "message": str(e)})
        except:
            pass

    finally:
        logger.info(f"WebSocket connection closed: {session_id}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info",
    )