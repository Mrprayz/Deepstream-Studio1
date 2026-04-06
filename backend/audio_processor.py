import numpy as np
import librosa
from scipy import signal
from typing import Tuple, Optional
import webrtcvad
from config import settings
import io


class AudioProcessor:
    """Handles audio preprocessing, VAD, and noise suppression."""

    def __init__(self):
        self.vad = webrtcvad.Vad()
        self.vad.set_mode(2)  # Aggressive VAD
        self.sample_rate = settings.AUDIO_SAMPLE_RATE

    def process_chunk(self, audio_bytes: bytes) -> Tuple[np.ndarray, float, bool]:
        """
        Process audio chunk with VAD and noise suppression.

        Returns:
            Tuple of (processed_audio, energy_level, has_speech)
        """
        # Convert bytes to numpy array
        audio = np.frombuffer(audio_bytes, dtype=np.int16).astype(np.float32) / 32768.0

        # Detect voice activity
        has_speech = self._detect_speech(audio_bytes)

        if has_speech:
            # Apply noise suppression
            audio = self._suppress_noise(audio)

            # Auto-gain control
            audio = self._apply_agc(audio)

        # Calculate energy level (0-1 range)
        energy = np.abs(audio).max()

        return audio, energy, has_speech

    def _detect_speech(self, audio_bytes: bytes) -> bool:
        """Detect if audio chunk contains speech using WebRTC VAD."""
        try:
            # WebRTC VAD requires 16-bit PCM audio at specific frame sizes
            # 20ms, 30ms, or 40ms
            return self.vad.is_speech(audio_bytes, self.sample_rate)
        except Exception as e:
            print(f"VAD error: {e}")
            return True  # Assume speech if VAD fails

    def _suppress_noise(self, audio: np.ndarray) -> np.ndarray:
        """Suppress background noise using spectral subtraction."""
        # Simple spectral subtraction
        D = librosa.stft(audio, n_fft=2048, hop_length=512)
        magnitude = np.abs(D)
        phase = np.angle(D)

        # Estimate noise spectrum from silence periods
        noise_profile = np.percentile(magnitude, 25, axis=1, keepdims=True)

        # Subtract noise
        cleaned_magnitude = np.maximum(
            magnitude - 0.5 * noise_profile, 0.1 * noise_profile
        )

        # Reconstruct
        D_cleaned = cleaned_magnitude * np.exp(1j * phase)
        audio_cleaned = librosa.istft(D_cleaned, hop_length=512)

        # Trim to original length
        return audio_cleaned[: len(audio)]

    def _apply_agc(self, audio: np.ndarray, target_level: float = 0.7) -> np.ndarray:
        """Apply automatic gain control to normalize audio level."""
        current_level = np.abs(audio).max()

        if current_level > 0:
            gain = target_level / current_level
            audio = np.clip(audio * gain, -1.0, 1.0)

        return audio

    def resample(
        self, audio: np.ndarray, source_sr: int, target_sr: int = None
    ) -> np.ndarray:
        """Resample audio to target sample rate."""
        if target_sr is None:
            target_sr = self.sample_rate

        if source_sr != target_sr:
            audio = librosa.resample(audio, orig_sr=source_sr, target_sr=target_sr)

        return audio

    def to_pcm_bytes(self, audio: np.ndarray) -> bytes:
        """Convert float audio to PCM bytes."""
        audio = np.clip(audio, -1.0, 1.0)
        audio_int = (audio * 32767).astype(np.int16)
        return audio_int.tobytes()

    @staticmethod
    def from_pcm_bytes(data: bytes) -> np.ndarray:
        """Convert PCM bytes to float audio."""
        audio = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0
        return audio


class VoicePresets:
    """Predefined voice characteristics for different accents."""

    PRESETS = {
        "american": {
            "pitch_shift": 0.0,
            "speed_factor": 1.0,
            "formant_shift": 0.0,
            "description": "American English accent",
        },
        "british": {
            "pitch_shift": -1.5,
            "speed_factor": 0.95,
            "formant_shift": 0.3,
            "description": "British English accent",
        },
        "australian": {
            "pitch_shift": -0.5,
            "speed_factor": 1.05,
            "formant_shift": -0.2,
            "description": "Australian English accent",
        },
    }

    @classmethod
    def get_preset(cls, name: str) -> Optional[dict]:
        """Get preset by name."""
        return cls.PRESETS.get(name.lower())

    @classmethod
    def list_presets(cls) -> dict:
        """List all available presets."""
        return cls.PRESETS

    @staticmethod
    def apply_pitch_shift(audio: np.ndarray, semitones: float, sr: int) -> np.ndarray:
        """Apply pitch shifting to audio."""
        if semitones == 0:
            return audio

        # Use librosa pitch shift
        return librosa.effects.pitch_shift(audio, sr=sr, n_steps=semitones)

    @staticmethod
    def apply_time_stretch(audio: np.ndarray, factor: float) -> np.ndarray:
        """Apply time stretching to audio."""
        if factor == 1.0:
            return audio

        # Use librosa time stretch
        return librosa.effects.time_stretch(audio, rate=factor)