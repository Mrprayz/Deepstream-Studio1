import { create } from "zustand";
import { Session, OutputSettings, StreamStats, SystemStats } from "../types";

interface StudioStore {
  // Session state
  session: Session | null;
  setSession: (session: Session | null) => void;
  
  // UI state
  isStreaming: boolean;
  setIsStreaming: (streaming: boolean) => void;
  
  isCleanMode: boolean;
  setIsCleanMode: (clean: boolean) => void;
  
  isBorderless: boolean;
  setIsBorderless: (borderless: boolean) => void;
  
  isAlwaysOnTop: boolean;
  setIsAlwaysOnTop: (onTop: boolean) => void;
  
  selectedAspectRatio: "16:9" | "9:16" | "1:1" | "4:5";
  setSelectedAspectRatio: (ratio: "16:9" | "9:16" | "1:1" | "4:5") => void;
  
  selectedResolution: "1280x704" | "1920x1080" | "custom";
  setSelectedResolution: (resolution: "1280x704" | "1920x1080" | "custom") => void;
  
  // Media state
  characterImagePath: string | null;
  setCharacterImagePath: (path: string | null) => void;
  
  voicePreset: string;
  setVoicePreset: (preset: string) => void;
  
  referenceAudioPath: string | null;
  setReferenceAudioPath: (path: string | null) => void;
  
  currentPrompt: string;
  setCurrentPrompt: (prompt: string) => void;
  
  // Monitoring state
  streamStats: StreamStats | null;
  setStreamStats: (stats: StreamStats | null) => void;
  
  systemStats: SystemStats | null;
  setSystemStats: (stats: SystemStats | null) => void;
  
  // Settings
  outputSettings: OutputSettings;
  updateOutputSettings: (partial: Partial<OutputSettings>) => void;
  
  // UI state
  showEthicsModal: boolean;
  setShowEthicsModal: (show: boolean) => void;
  
  showAgeGate: boolean;
  setShowAgeGate: (show: boolean) => void;
  
  userConsented: boolean;
  setUserConsented: (consented: boolean) => void;
  
  userAge18Plus: boolean;
  setUserAge18Plus: (age18: boolean) => void;
}

export const useStore = create<StudioStore>((set) => ({
  // Session
  session: null,
  setSession: (session) => set({ session }),
  
  // Streaming
  isStreaming: false,
  setIsStreaming: (isStreaming) => set({ isStreaming }),
  
  isCleanMode: false,
  setIsCleanMode: (isCleanMode) => set({ isCleanMode }),
  
  isBorderless: false,
  setIsBorderless: (isBorderless) => set({ isBorderless }),
  
  isAlwaysOnTop: false,
  setIsAlwaysOnTop: (isAlwaysOnTop) => set({ isAlwaysOnTop }),
  
  // Aspect ratio & resolution
  selectedAspectRatio: "16:9",
  setSelectedAspectRatio: (selectedAspectRatio) =>
    set({ selectedAspectRatio }),
  
  selectedResolution: "1280x704",
  setSelectedResolution: (selectedResolution) =>
    set({ selectedResolution }),
  
  // Media
  characterImagePath: null,
  setCharacterImagePath: (characterImagePath) =>
    set({ characterImagePath }),
  
  voicePreset: "american",
  setVoicePreset: (voicePreset) => set({ voicePreset }),
  
  referenceAudioPath: null,
  setReferenceAudioPath: (referenceAudioPath) =>
    set({ referenceAudioPath }),
  
  currentPrompt: "",
  setCurrentPrompt: (currentPrompt) => set({ currentPrompt }),
  
  // Stats
  streamStats: null,
  setStreamStats: (streamStats) => set({ streamStats }),
  
  systemStats: null,
  setSystemStats: (systemStats) => set({ systemStats }),
  
  // Output settings
  outputSettings: {
    resolution: "1280x704",
    aspect_ratio: "16:9",
    clean_mode: false,
    borderless: false,
    always_on_top: false,
    watermark_enabled: true,
    watermark_opacity: 0.8,
    background_mode: "blur",
  },
  updateOutputSettings: (partial) =>
    set((state) => ({
      outputSettings: {
        ...state.outputSettings,
        ...partial,
      },
    })),
  
  // Ethics
  showEthicsModal: false,
  setShowEthicsModal: (showEthicsModal) => set({ showEthicsModal }),
  
  showAgeGate: false,
  setShowAgeGate: (showAgeGate) => set({ showAgeGate }),
  
  userConsented: false,
  setUserConsented: (userConsented) => set({ userConsented }),
  
  userAge18Plus: false,
  setUserAge18Plus: (userAge18Plus) => set({ userAge18Plus }),
}));