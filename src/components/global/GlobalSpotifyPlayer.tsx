import { useEffect, useRef } from 'react';
import { useStore } from '../../stores';
import { userConfig } from '../../config/index';

export default function GlobalSpotifyPlayer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const setSpotifyController = useStore((s: any) => s.setSpotifyController);
  const setSpotifyIsPlaying = useStore((s: any) => s.setSpotifyIsPlaying);
  const setSpotifyTrack = useStore((s: any) => s.setSpotifyTrack);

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
        uri: `spotify:playlist:${userConfig.spotify.playlistId}`,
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
      
      IFrameAPI.createController(element, options, callback);
    };

    return () => {
      document.body.removeChild(script);
      delete (window as any).onSpotifyIframeApiReady;
    };
  }, [setSpotifyController, setSpotifyIsPlaying, setSpotifyTrack]);

  return (
    <div 
      className="fixed bottom-0 right-0 w-[400px] h-[100px] z-[-1] opacity-0 pointer-events-none"
    >
      <div ref={containerRef}></div>
    </div>
  );
}
