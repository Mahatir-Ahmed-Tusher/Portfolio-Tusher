import { create } from 'zustand';
import { createSystemSlice, type SystemSlice } from './slices/system';
import { createSpotifySlice, type SpotifySlice } from './slices/spotify';

export type StoreState = SystemSlice & SpotifySlice;

export const useStore = create<StoreState>((...a) => ({
  ...createSystemSlice(...a),
  ...createSpotifySlice(...a),
}));
