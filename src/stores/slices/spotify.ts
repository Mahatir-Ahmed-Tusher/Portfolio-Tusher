import type { StateCreator } from 'zustand';

export interface SpotifyTrackInfo {
  name: string;
  artist: string;
  coverUrl: string;
}

export interface SpotifySlice {
  spotifyController: any | null;
  spotifyIsPlaying: boolean;
  spotifyTrack: SpotifyTrackInfo | null;
  setSpotifyController: (controller: any) => void;
  setSpotifyIsPlaying: (playing: boolean) => void;
  setSpotifyTrack: (track: SpotifyTrackInfo) => void;
}

export const createSpotifySlice: StateCreator<SpotifySlice> = (set) => ({
  spotifyController: null,
  spotifyIsPlaying: false,
  spotifyTrack: null,
  setSpotifyController: (controller) => set({ spotifyController: controller }),
  setSpotifyIsPlaying: (playing) => set({ spotifyIsPlaying: playing }),
  setSpotifyTrack: (track) => set({ spotifyTrack: track }),
});
