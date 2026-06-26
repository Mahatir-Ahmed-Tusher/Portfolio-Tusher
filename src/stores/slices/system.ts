import type { StateCreator } from 'zustand';

export interface SystemSlice {
  dark: boolean;
  volume: number;
  brightness: number;
  wifi: boolean;
  bluetooth: boolean;
  airdrop: boolean;
  fullscreen: boolean;
  focusMode: boolean;
  toggleWIFI: () => void;
  toggleBluetooth: () => void;
  toggleAirdrop: () => void;
  toggleFullScreen: (v: boolean) => void;
  toggleFocus: () => void;
  setVolume: (v: number) => void;
  setBrightness: (v: number) => void;
}

const loadSetting = <T>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(`portfolio-settings-${key}`);
    return v !== null ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const saveSetting = (key: string, value: unknown) => {
  try {
    localStorage.setItem(`portfolio-settings-${key}`, JSON.stringify(value));
  } catch {
    // localStorage may be unavailable
  }
};

const applyDarkClass = () => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('dark');
  }
};

export const createSystemSlice: StateCreator<SystemSlice> = (set) => ({
  dark: true,
  volume: loadSetting<number>('volume', 50),
  brightness: loadSetting<number>('brightness', 100),
  wifi: true,
  bluetooth: true,
  airdrop: true,
  fullscreen: false,
  focusMode: false,
  toggleWIFI: () => set((state) => ({ wifi: !state.wifi })),
  toggleBluetooth: () => set((state) => ({ bluetooth: !state.bluetooth })),
  toggleAirdrop: () => set((state) => ({ airdrop: !state.airdrop })),
  toggleFullScreen: (v) =>
    set(() => {
      if (v && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else if (!v && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      return { fullscreen: v };
    }),
  toggleFocus: () => set((state) => ({ focusMode: !state.focusMode })),
  setVolume: (v) =>
    set(() => {
      saveSetting('volume', v);
      return { volume: v };
    }),
  setBrightness: (v) =>
    set(() => {
      saveSetting('brightness', v);
      return { brightness: v };
    }),
});
