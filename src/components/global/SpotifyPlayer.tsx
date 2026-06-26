import { useState, useEffect, useRef } from 'react';
import DraggableWindow from './DraggableWindow';
import { useStore } from '../../stores';

interface SpotifyPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  playlistId: string;
}

export default function SpotifyPlayer({ isOpen, onClose, playlistId }: SpotifyPlayerProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const setSpotifyController = useStore((s: any) => s.setSpotifyController);
  const setSpotifyIsPlaying = useStore((s: any) => s.setSpotifyIsPlaying);
  const setSpotifyTrack = useStore((s: any) => s.setSpotifyTrack);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // 1. Load Spotify IFrame API script
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    document.body.appendChild(script);

    // 2. Define the global callback
    (window as any).onSpotifyIframeApiReady = (IFrameAPI: any) => {
      if (!containerRef.current) return;
      
      const element = containerRef.current;
      const options = {
        uri: `spotify:playlist:${playlistId}`,
        width: '100%',
        height: '100%',
        theme: '0'
      };
      
      const callback = (EmbedController: any) => {
        setSpotifyController(EmbedController);
        
        EmbedController.addListener('playback_update', (e: any) => {
          setSpotifyIsPlaying(!e.data.isPaused);
          
          if (e.data.track) {
            setSpotifyTrack({
              name: e.data.track.name,
              artist: e.data.track.artists.map((a: any) => a.name).join(', '),
              coverUrl: e.data.track.coverArt?.sources?.[0]?.url || '/img/icons/spotify.png',
            });
          }
        });
      };
      
      let controllerCreated = false;
      if (!controllerCreated && element) {
        controllerCreated = true;
        IFrameAPI.createController(element, options, callback);
      }
    };
    
    // Check if script is already loaded
    if (!document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')) {
      const script = document.createElement('script');
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      document.body.appendChild(script);
    } else {
      // If script is already in DOM, try to re-trigger if possible, 
      // but the iframe below acts as a foolproof fallback.
    }

    return () => {
      // Clean up controller logic if needed
    };
  }, [playlistId, setSpotifyController, setSpotifyIsPlaying, setSpotifyTrack]);

  if (!mounted) return null;

  // We don't return null so the iframe stays alive in the background
  // Use opacity and pointer-events instead of display:none so the iframe can calculate its dimensions
  return (
    <div style={{ 
      opacity: isOpen ? 1 : 0, 
      pointerEvents: isOpen ? 'auto' : 'none',
      visibility: isOpen ? 'visible' : 'hidden',
      zIndex: isOpen ? 9999 : -1
    }}>
      <DraggableWindow
        title="Spotify Player"
        onClose={onClose}
        initialPosition={{ 
          x: typeof window !== 'undefined' ? Math.floor(window.innerWidth * 0.1) : 100, 
          y: typeof window !== 'undefined' ? Math.floor(window.innerHeight * 0.2) : 100 
        }}
        className={`w-[90vw] md:max-w-md transition-all duration-300 ${isMinimized ? 'h-16' : 'h-[300px]'}`}
        initialSize={{ width: 800, height: 600 }}
      >
        <div className={`h-full transition-all duration-300 ${isMinimized ? 'hidden' : 'block'}`}>
          <iframe 
            ref={containerRef as any}
            src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
            width="100%" 
            height="100%" 
            frameBorder="0" 
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
            loading="lazy"
            className="w-full h-full border-0 rounded-xl"
          />
        </div>
      </DraggableWindow>
    </div>
  );
}