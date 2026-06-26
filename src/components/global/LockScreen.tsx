import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IoLockClosed,
  IoLockOpen,
  IoPower,
  IoRefresh,
  IoMoon,
  IoChevronForward,
  IoFlashlight,
  IoCamera,
} from 'react-icons/io5';
import meAvatar from '../../assets/images/me.svg';

interface LockScreenProps {
  isMobile: boolean;
  wallpaper: string;
  onUnlock: () => void;
}

export default function LockScreen({ isMobile, wallpaper, onUnlock }: LockScreenProps) {
  const [password, setPassword] = useState('');
  const [isLoginPanelOpen, setIsLoginPanelOpen] = useState(false);
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [isFaceIdUnlocked, setIsFaceIdUnlocked] = useState(false);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [powerAction, setPowerAction] = useState<string | null>(null);

  // Time & Date updater
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Format time as hh:mm
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12; // 12-hour format
      setTime(`${hours}:${minutes}`);

      // Format date as "Weekday, Month Day"
      const weekday = now.toLocaleDateString('en-US', { weekday: 'long' });
      const month = now.toLocaleDateString('en-US', { month: 'long' });
      const day = now.getDate();
      setDate(`${weekday}, ${month} ${day}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulating Face ID on mobile mount
  useEffect(() => {
    if (isMobile) {
      const timer = setTimeout(() => {
        setIsFaceIdUnlocked(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [isMobile]);

  // Handle Desktop Unlock
  const handleUnlock = () => {
    // Unlocks with any password or empty password
    onUnlock();
  };

  // Keyboard navigation for desktop login panel
  useEffect(() => {
    if (isMobile || !isLoginPanelOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLoginPanelOpen(false);
        setPassword('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobile, isLoginPanelOpen]);

  // Handle desktop body click to show login panel
  const handleScreenClick = () => {
    if (!isMobile && !isLoginPanelOpen) {
      setIsLoginPanelOpen(true);
    }
  };

  // Trigger Power Action simulation
  const handlePowerAction = (action: string) => {
    setPowerAction(action);
    setTimeout(() => {
      if (action === 'restart') {
        setPowerAction(null);
        setIsLoginPanelOpen(false);
      } else {
        // Shut Down / Sleep - keep it dark or reset after a delay
        setTimeout(() => setPowerAction(null), 3000);
      }
    }, 1500);
  };

  // Render Power action full-screen blackouts for simulated Shut Down/Sleep
  if (powerAction) {
    return (
      <div className="fixed inset-0 bg-black z-[9999] flex flex-col items-center justify-center text-white font-sans">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col items-center space-y-4"
        >
          {powerAction === 'restart' ? (
            <>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              <span className="text-sm text-white/60">Restarting...</span>
            </>
          ) : powerAction === 'shutdown' ? (
            <span className="text-sm text-white/60">Shutting down...</span>
          ) : (
            <span className="text-sm text-white/60">Entering Sleep Mode...</span>
          )}
        </motion.div>
      </div>
    );
  }

  // --- MOBILE (iOS STYLE) ---
  if (isMobile) {
    return (
      <div
        className="fixed inset-0 select-none overflow-hidden flex flex-col justify-between items-center text-white z-[9999]"
        style={{
          backgroundImage: `url("${wallpaper}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        onClick={onUnlock}
      >
        <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" />
        {/* Top bar & Status */}
        <div className="w-full pt-5 px-6 flex justify-between items-center z-10 text-[13px] font-semibold text-white/80">
          <span>Carrier</span>
          {/* Face ID Lock Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            onClick={() => setIsFaceIdUnlocked(!isFaceIdUnlocked)}
            className="cursor-pointer"
          >
            {isFaceIdUnlocked ? (
              <motion.div
                initial={{ rotate: -15 }}
                animate={{ rotate: 0 }}
                className="text-green-400 flex items-center justify-center"
              >
                <IoLockOpen size={20} />
              </motion.div>
            ) : (
              <div className="text-white">
                <IoLockClosed size={20} />
              </div>
            )}
          </motion.div>
          <div className="flex items-center gap-1.5">
            <span>100%</span>
            <div className="w-5 h-2.5 rounded-[3px] border border-white/60 p-[1px]">
              <div className="h-full w-full bg-white rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Clock & Date Area */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="flex flex-col items-center z-10"
        >
          <span
            className="text-sm tracking-wide font-medium text-white/80 uppercase"
            style={{ fontFamily: 'var(--font-sf-text)' }}
          >
            {date}
          </span>
          <span
            className="text-[76px] font-bold tracking-tighter leading-none mt-1"
            style={{ fontFamily: 'var(--font-sf-rounded)' }}
          >
            {time}
          </span>
        </motion.div>

        {/* Camera / Flashlight Overlays for simulated feedback */}
        <AnimatePresence>
          {isCameraActive && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black z-50 flex items-center justify-center"
            >
              <div className="text-center space-y-4">
                <IoCamera size={48} className="mx-auto text-white" />
                <p className="text-sm text-white/60">Camera simulator active</p>
                <button
                  onClick={() => setIsCameraActive(false)}
                  className="px-4 py-2 bg-white/10 rounded-full text-xs"
                >
                  Close Camera
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isFlashlightOn && (
          <div className="absolute inset-x-0 top-0 h-24 bg-white/10 blur-xl pointer-events-none z-0" />
        )}

        {/* Bottom swipe-to-unlock drawer & home bar */}
        <div className="w-full pb-10 flex flex-col items-center space-y-8 z-10">
          {/* Flashlight and Camera circular buttons */}
          <div className="flex justify-between w-full max-w-[280px] px-2">
            <button
              onClick={() => setIsFlashlightOn(!isFlashlightOn)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isFlashlightOn
                  ? 'bg-white text-black'
                  : 'bg-black/40 backdrop-blur-md text-white border border-white/15'
              }`}
            >
              <IoFlashlight size={20} />
            </button>
            <button
              onClick={() => setIsCameraActive(true)}
              className="w-12 h-12 rounded-full flex items-center justify-center bg-black/40 backdrop-blur-md text-white border border-white/15 active:bg-white active:text-black transition-all"
            >
              <IoCamera size={20} />
            </button>
          </div>

          {/* Swipe gesture container using framer motion */}
          <div className="flex flex-col items-center w-full">
            <span className="text-[13px] text-white/70 font-medium tracking-wide animate-pulse mb-3">
              {isFaceIdUnlocked ? 'Swipe up to unlock' : 'Face ID Required'}
            </span>

            {/* iOS Home Bar Indicator - draggable to unlock */}
            <motion.div
              drag="y"
              dragConstraints={{ top: -160, bottom: 0 }}
              dragElastic={{ top: 0.1, bottom: 0 }}
              onDragEnd={(event, info) => {
                if (info.offset.y < -70) {
                  onUnlock();
                }
              }}
              onClick={onUnlock} // Tap fallback
              whileTap={{ scale: 0.95 }}
              className="w-[140px] h-[5px] bg-white rounded-full cursor-pointer shadow-lg relative flex items-center justify-center group"
            >
              {/* Pulsing indicator above home bar */}
              <div className="absolute -top-3 w-8 h-1 bg-white/20 rounded-full group-hover:bg-white/40 transition-colors" />
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // --- DESKTOP (macOS STYLE) ---
  return (
    <div
      onClick={handleScreenClick}
      className={`fixed inset-0 select-none overflow-hidden flex flex-col justify-between items-center text-white z-[9999] transition-all duration-700 ${
        isLoginPanelOpen ? 'cursor-default' : 'cursor-pointer'
      }`}
      style={{
        backgroundImage: `url("${wallpaper}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" />
      <AnimatePresence mode="wait">
        {!isLoginPanelOpen ? (
          // Clock view
          <motion.div
            key="desktop-clock-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 flex flex-col justify-between items-center pt-24 pb-16 z-10"
          >
            {/* Clock & Date */}
            <motion.div
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              className="flex flex-col items-center text-center space-y-2"
            >
              <span
                className="text-[96px] font-semibold tracking-tight leading-none drop-shadow-lg"
                style={{ fontFamily: 'var(--font-sf-display)' }}
              >
                {time}
              </span>
              <span
                className="text-xl font-medium tracking-wide drop-shadow-md text-white/90"
                style={{ fontFamily: 'var(--font-sf-text)' }}
              >
                {date}
              </span>
            </motion.div>

            {/* Click to unlock */}
            <div
              className="text-sm font-light tracking-wide text-white/50 animate-pulse drop-shadow"
              style={{ fontFamily: 'var(--font-sf-text)' }}
            >
              Click anywhere to unlock
            </div>
          </motion.div>
        ) : (
          // Login Panel View
          <motion.div
            key="desktop-login-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-black/15 backdrop-blur-3xl flex flex-col justify-between items-center pt-32 pb-16 z-20"
          >
            {/* User Profile Info */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="flex flex-col items-center text-center"
            >
              {/* Avatar circle */}
              <div className="w-[96px] h-[96px] rounded-full border-2 border-white/20 p-0.5 shadow-2xl bg-white/5 overflow-hidden">
                <img
                  src="/src/assets/images/me.svg"
                  alt="Mahatir Avatar"
                  className="w-full h-full object-cover rounded-full select-none"
                />
              </div>

              {/* User Name */}
              <h2
                className="text-[19px] font-semibold tracking-wide mt-4 text-white drop-shadow"
                style={{ fontFamily: 'var(--font-sf-text)' }}
              >
                Mahatir
              </h2>

              {/* Sign In Button */}
              <motion.div
                className="flex justify-center items-center mt-5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnlock();
                  }}
                  className="flex items-center justify-center gap-2 px-6 py-1.5 rounded-full border border-white/25 bg-white/12 backdrop-blur-md text-[13px] text-white tracking-wide cursor-pointer outline-none transition-all hover:bg-white/20 shadow-lg active:scale-95"
                  style={{ fontFamily: 'var(--font-sf-text)' }}
                >
                  Sign In
                </button>
              </motion.div>

              {/* Hint */}
              <span
                className="text-[11px] text-white/40 tracking-wider mt-4"
                style={{ fontFamily: 'var(--font-sf-text)' }}
              >
                Press Enter to sign in
              </span>
            </motion.div>

            {/* Bottom Actions: Sleep, Restart, Shutdown */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-center gap-10"
            >
              <button
                onClick={() => handlePowerAction('sleep')}
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center border border-white/10 transition-all shadow group-hover:scale-105">
                  <IoMoon size={16} />
                </div>
                <span
                  className="text-[11px] font-medium text-white/70 tracking-wide"
                  style={{ fontFamily: 'var(--font-sf-text)' }}
                >
                  Sleep
                </span>
              </button>
              <button
                onClick={() => handlePowerAction('restart')}
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center border border-white/10 transition-all shadow group-hover:scale-105">
                  <IoRefresh size={16} />
                </div>
                <span
                  className="text-[11px] font-medium text-white/70 tracking-wide"
                  style={{ fontFamily: 'var(--font-sf-text)' }}
                >
                  Restart
                </span>
              </button>
              <button
                onClick={() => handlePowerAction('shutdown')}
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center border border-white/10 transition-all shadow group-hover:scale-105">
                  <IoPower size={16} />
                </div>
                <span
                  className="text-[11px] font-medium text-white/70 tracking-wide"
                  style={{ fontFamily: 'var(--font-sf-text)' }}
                >
                  Shut Down
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
