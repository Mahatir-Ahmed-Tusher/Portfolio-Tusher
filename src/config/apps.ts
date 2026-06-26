/**
 * Application configuration (Spotify, Resume, etc.)
 */

import type { SpotifyConfig, ResumeConfig } from '../types';

export const spotify: SpotifyConfig = {
  playlistId: '4FYSsrj7QSLriQjTAdh9wg',
  playlistName: 'My Playlist',
};

export const resume: ResumeConfig = {
  url: 'https://drive.google.com/file/d/1ZyaeXLpdOtPUygFCu55yYCQSEdW3K4pm/view',
  localPath: '/resume.pdf',
};
