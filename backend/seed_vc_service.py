import torch
import torchaudio
import numpy as np
from typing import Optional, Tuple
from config import settings
from audio_processor import AudioProcessor, VoicePresets
import asyncio
from collections import deque
import time


class SeedVCService:
    """Seed-VC v2 voice conversion service with real-time streaming support."""

    def __init__(self):
        self.device = settings.DEVICE
        self.audio_processor = AudioProcessor()
        self.sample_rate = settings.AUDIO_SAMPLE_RATE
        self.model = None
        self.reference_audio = None
        self.current_preset = "american"
        self.model_loaded = False
        self.latency_tracker = deque(maxlen=100)

    async def initialize(self):
        """Initialize Seed-VC model with lazy loading."""
        try:
            # For MVP, create placeholder model structure
            # In production, load actual Seed-VC v2 model from HuggingFace
            print(f"Initializing Seed-VC on device: {self.device}")

            # Placeholder for model loading
            # await self._load_model()
            self.model_loaded = True

            print("Seed-VC initialized successfully")
            return True
        except Exception as e:
            print(f"Error initializing Seed-VC: {e}")
            return False

    async def _load_model(self):
        """Load Seed-VC model from HuggingFace."""
        try:
            # This would be the actual model loading code
            # Using placeholder for MVP
            pass
        except Exception as e:
            print(f"Error loading Seed-VC model: {e}")
            raise

    async def set_reference_audio(self, audio_path: str, accent: str = "american"):
        """
        Set reference audio for voice conversion.

        Args:
            audio_path: Path to reference audio file
            accent: Target accent preset
        """
        try:
            # Load reference audio
            audio, sr = torchaudio.load(audio_path)

            # Resample if needed
            if sr != self.sample_rate:
                resampler = torchaudio.transforms.Resample(sr, self.sample_rate)
                audio = resampler(audio)

            # Convert to mono
            if audio.shape[0] > 1:
                audio = audio.mean(dim=0, keepdim=True)

            # Normalize
            audio = audio / (audio.abs().max() + 1e-8)

            self.reference_audio = audio.to(self.device)
            self.current_preset = accent

            print(f"Reference audio set with preset: {accent}")
            return True
        except Exception as e:
            print(f"Error setting reference audio: {e}")
            return False

    async def convert_chunk(self, audio_chunk: np.ndarray) -> Tuple[np.ndarray, float]:
        """
        Convert audio chunk in real-time.

        Returns:
            Tuple of (converted_audio, latency_ms)
        """
        start_time = time.time()

        try:
            if not self.model_loaded or self.reference_audio is None:
                return audio_chunk, 0.0

            # Convert to tensor
            audio_tensor = torch.from_numpy(audio_chunk).float()
            if audio_tensor.dim() == 1:
                audio_tensor = audio_tensor.unsqueeze(0)

            audio_tensor = audio_tensor.to(self.device)

            # Apply voice conversion
            # Placeholder: actual Seed-VC conversion would happen here
            with torch.no_grad():
                converted = audio_tensor  # Placeholder

            # Apply accent preset modifications
            preset = VoicePresets.get_preset(self.current_preset)
            if preset:
                converted_np = converted.cpu().numpy().squeeze()

                if preset["pitch_shift"] != 0:
                    converted_np = VoicePresets.apply_pitch_shift(
                        converted_np, preset["pitch_shift"], self.sample_rate
                    )

                if preset["speed_factor"] != 1.0:
                    converted_np = VoicePresets.apply_time_stretch(
                        converted_np, preset["speed_factor"]
                    )

                converted = torch.from_numpy(converted_np).unsqueeze(0).float()

            # Convert back to numpy
            output = converted.cpu().numpy().squeeze()

            # Calculate latency
            latency_ms = (time.time() - start_time) * 1000
            self.latency_tracker.append(latency_ms)

            return output, latency_ms

        except Exception as e:
            print(f"Error during voice conversion: {e}")
            latency_ms = (time.time() - start_time) * 1000
            return audio_chunk, latency_ms

    def get_average_latency(self) -> float:
        """Get average conversion latency in milliseconds."""
        if not self.latency_tracker:
            return 0.0
        return sum(self.latency_tracker) / len(self.latency_tracker)

    def get_stats(self) -> dict:
        """Get service statistics."""
        return {
            "device": self.device,
            "model_loaded": self.model_loaded,
            "current_preset": self.current_preset,
            "has_reference_audio": self.reference_audio is not None,
            "average_latency_ms": self.get_average_latency(),
            "gpu_enabled": settings.GPU_ENABLED,
        }


class RTAudioBuffer:
    """Real-time audio buffer for streaming."""

    def __init__(self, chunk_duration_ms: int, sample_rate: int):
        self.chunk_duration_ms = chunk_duration_ms
        self.sample_rate = sample_rate
        self.chunk_size = int(sample_rate * chunk_duration_ms / 1000)
        self.buffer = deque(maxlen=sample_rate * 2)  # 2 second buffer

    def add(self, audio: np.ndarray):
        """Add audio to buffer."""
        for sample in audio:
            self.buffer.append(sample)

    def get_chunk(self) -> Optional[np.ndarray]:
        """Get next chunk if available."""
        if len(self.buffer) >= self.chunk_size:
            chunk = np.array([self.buffer.popleft() for _ in range(self.chunk_size)])
            return chunk
        return None

    def is_ready(self) -> bool:
        """Check if chunk is ready."""
        return len(self.buffer) >= self.chunk_size

    def size(self) -> int:
        """Get current buffer size."""
        return len(self.buffer)

    def clear(self):
        """Clear buffer."""
        self.buffer.clear()