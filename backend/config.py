from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Application configuration from environment variables."""

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 3000
    DEBUG: bool = False

    # GPU
    DEVICE: str = "cuda" if os.environ.get("CUDA_VISIBLE_DEVICES") else "cpu"
    GPU_ENABLED: bool = DEVICE == "cuda"
    FP16_QUANTIZATION: bool = True

    # Models
    DECART_API_KEY: Optional[str] = None
    SEED_VC_HF_TOKEN: Optional[str] = None
    SEED_VC_MODEL: str = "jsalt2024/seed-vc-gpu-audiodec"

    # Audio
    AUDIO_SAMPLE_RATE: int = 16000
    AUDIO_CHUNK_DURATION_MS: int = 180
    AUDIO_FORMAT: str = "pcm"
    AUDIO_CHANNELS: int = 1

    # Video
    VIDEO_WIDTH: int = 1280
    VIDEO_HEIGHT: int = 704
    VIDEO_FPS: int = 25

    # Pipeline
    MAX_LATENCY_MS: int = 800
    VAD_THRESHOLD: float = 0.5
    NOISE_GATE_DB: float = -40.0

    # Session
    SESSION_TIMEOUT_MINUTES: int = 30
    MAX_SESSION_DURATION_MINUTES: int = 30

    # Security
    MAX_CONCURRENT_SESSIONS: int = 3
    RATE_LIMIT_PER_MINUTE: int = 100

    # Paths
    DB_PATH: str = "database.db"
    TEMP_DIR: str = "/tmp/deepfake-studio"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()