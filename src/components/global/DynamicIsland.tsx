import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BsBellFill,
  BsMusicNote,
  BsArrowUpRightSquare,
  BsStopwatch,
} from 'react-icons/bs';
import { IoIosPlay, IoIosPause } from 'react-icons/io';
import { userConfig } from '../../config/index';
import { useStore } from '../../stores';

type IslandState = 'idle' | 'compact' | 'expanded';
type NotifType = 'generic' | 'music' | 'appLaunch' | 'timer';

interface IslandNotif {
  message: string;
  type: NotifType;
  timerEnd?: number;
}

export default function DynamicIsland() {
  const [state, setState] = useState<IslandState>('idle');
  const [isHovered, setIsHovered] = useState(false);
  const [notification, setNotification] = useState<IslandNotif | null>(null);
  const [timerDisplay, setTimerDisplay] = useState('');
  
  const spotifyIsPlaying = useStore((s) => s.spotifyIsPlaying);
  const spotifyController = useStore((s) => s.spotifyController);
  const spotifyTrack = useStore((s) => s.spotifyTrack);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-collapse after expand
  useEffect(() => {
    if (state === 'expanded') {
      timeoutRef.current = setTimeout(() => {
        setState('compact');
      }, 5000);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [state]);

  // Timer countdown display
  useEffect(() => {
    if (notification?.type === 'timer' && notification.timerEnd) {
      const update = () => {
        const remaining = Math.max(0, notification.timerEnd! - Date.now());
        const m = Math.floor(remaining / 60000);
        const s = Math.floor((remaining % 60000) / 1000);
        setTimerDisplay(`${m}:${s.toString().padStart(2, '0')}`);
        if (remaining === 0 && timerRef.current) clearInterval(timerRef.current);
      };
      update();
      timerRef.current = setInterval(update, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [notification]);

  // Listen for notifications
  useEffect(() => {
    const handleNotification = (e: CustomEvent) => {
      const type: NotifType = e.detail?.type || 'generic';
      const timerEnd =
        type === 'timer' ? Date.now() + (e.detail?.duration || 60) * 1000 : undefined;
      setNotification({ message: e.detail?.message || 'New notification', type, timerEnd });
      setState('expanded');
      setTimeout(() => {
        setNotification(null);
        setState('idle');
      }, 4000);
    };

    window.addEventListener('island:notify', handleNotification as EventListener);
    return () => {
      window.removeEventListener('island:notify', handleNotification as EventListener);
    };
  }, []);

  const handleClick = () => {
    if (state === 'idle' || state === 'compact') {
      setState('expanded');
    } else {
      setState('idle');
    }
  };

  const getWidth = () => {
    if (state === 'expanded') return 360;
    if (state === 'compact' || isHovered) return 180;
    return 110;
  };

  const notifIcon = () => {
    if (!notification) return null;
    const icons: Record<NotifType, React.ReactNode> = {
      generic: <BsBellFill size={16} className="text-white" />,
      music: <BsMusicNote size={16} className="text-white" />,
      appLaunch: <BsArrowUpRightSquare size={16} className="text-white" />,
      timer: <BsStopwatch size={16} className="text-white" />,
    };
    const colors: Record<NotifType, string> = {
      generic: 'linear-gradient(135deg, #007AFF, #AF52DE)',
      music: 'linear-gradient(135deg, #FF2D55, #FF9500)',
      appLaunch: 'linear-gradient(135deg, #34C759, #007AFF)',
      timer: 'linear-gradient(135deg, #FF9500, #FF3B30)',
    };
    return { icon: icons[notification.type], color: colors[notification.type] };
  };

  return (
    <div
      className="fixed top-1.5 left-1/2 -translate-x-1/2 pointer-events-auto z-[10001] select-none"
    >
      <motion.div
        layout
        onClick={handleClick}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        animate={{
          width: getWidth(),
          height: state === 'expanded' ? 'auto' : 28,
        }}
        transition={{
          type: 'spring',
          stiffness: 320,
          damping: 28,
          mass: 0.6,
        }}
        style={{
          background: '#000000',
          borderRadius: state === 'expanded' ? 20 : 20,
          cursor: 'pointer',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-dynamic-island)',
          minHeight: 28,
        }}
        className="border border-white/5"
      >
        <AnimatePresence mode="wait">
          {state === 'expanded' ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="p-3"
            >
              {notification ? (
                <div className="flex items-center gap-3">
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      background: notifIcon()?.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {notifIcon()?.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-white/40 font-medium uppercase tracking-wider"
                      style={{ fontSize: 9 }}
                    >
                      {notification.type === 'music'
                        ? 'Now Playing'
                        : notification.type === 'appLaunch'
                        ? 'App Launched'
                        : notification.type === 'timer'
                        ? 'Timer'
                        : 'Notification'}
                    </div>
                    {notification.type === 'timer' ? (
                      <div className="text-white text-xl font-bold font-mono">
                        {timerDisplay}
                      </div>
                    ) : (
                      <div
                        className="text-white text-xs font-medium truncate"
                      >
                        {notification.message}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Now Playing Media Control */
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-green-500/20 border border-green-500/10 flex items-center justify-center flex-shrink-0">
                      <BsMusicNote size={16} className="text-[#1ED760]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-xs font-semibold truncate">
                        {spotifyTrack ? spotifyTrack.name : userConfig.spotify.playlistName}
                      </div>
                      <div className="text-white/40 text-[10px]">
                        {spotifyTrack ? spotifyTrack.artist : 'Spotify Playlist'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (spotifyController) {
                            spotifyController.togglePlay();
                          } else {
                            window.dispatchEvent(new CustomEvent('open-app', { detail: { app: 'spotify' } }));
                          }
                        }}
                        className="bg-transparent border-0 text-white cursor-pointer p-1.5 flex items-center hover:opacity-80 focus:outline-none"
                      >
                        {spotifyIsPlaying ? <IoIosPause size={14} /> : <IoIosPlay size={14} />}
                      </button>
                    </div>
                  </div>
                  {/* Progress bar simulation */}
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden mt-0.5">
                    <motion.div
                      style={{ height: '100%', borderRadius: 99, background: '#34C759', originX: 0 }}
                      animate={{ scaleX: spotifyIsPlaying ? [0.1, 0.95] : 0.1 }}
                      transition={spotifyIsPlaying ? { duration: 180, ease: 'linear', repeat: 0 } : { duration: 0.3 }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="compact"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-between h-full px-3"
              style={{ height: 28 }}
            >
              <div className="flex items-center gap-1.5">
                {spotifyIsPlaying && (
                  <motion.div
                    className="flex items-center gap-0.5"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [3, 9, 4, 7, 3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                        style={{ width: 2, borderRadius: 1, background: '#34C759' }}
                      />
                    ))}
                  </motion.div>
                )}
              </div>
              {/* Dynamic Island Camera Dot */}
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #1a1a1a 20%, #000000 100%)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
