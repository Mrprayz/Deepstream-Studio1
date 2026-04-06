export interface Session {
  session_id: string;
  user_id: string;
  preset: string;
  status: "created" | "started" | "ended";
  created_at: string;
}

export interface OutputSettings {
  resolution: "1280x704" | "1920x1080" | "custom";
  aspect_ratio: "16:9" | "9:16" | "1:1" | "4:5";
  clean_mode: boolean;
  borderless: boolean;
  always_on_top: boolean;
  watermark_enabled: boolean;
  watermark_opacity: number;
  background_mode: "blur" | "solid_color" | "letterbox";
  background_color?: string;
}

export interface StreamStats {
  latency_ms: number;
  avg_latency_ms: number;
  energy: number;
  has_speech: boolean;
  frame_count?: number;
  dropped_frames?: number;
  fps?: number;
}

export interface SystemStats {
  cpu_percent: number;
  memory_percent: number;
  memory_available_gb: number;
  gpu_enabled: boolean;
  gpu_memory_gb?: number;
  active_sessions: number;
}

export interface VoicePreset {
  pitch_shift: number;
  speed_factor: number;
  formant_shift: number;
  description: string;
}

export interface AspectRatioOption {
  label: string;
  ratio: "16:9" | "9:16" | "1:1" | "4:5";
  width: number;
  height: number;
  use_case: string;
}

export type PromptSuggestion = string;