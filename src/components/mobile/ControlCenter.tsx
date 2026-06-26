import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../stores';
import { 
  IoAirplane, IoBluetooth, IoWifi, IoCellular, 
  IoFlashlight, IoCalculator, IoCamera, IoTimerOutline 
} from 'react-icons/io5';
import { FaLock, FaBell, FaBellSlash, FaMoon, FaSun } from 'react-icons/fa';
import { BsEarbuds, BsPlayFill, BsPauseFill, BsSkipForwardFill, BsSkipBackwardFill } from 'react-icons/bs';
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';

/* ---- Vertical Slider ---- */
const VerticalSlider = ({
  icon,
  value,
  setValue,
  dark,
  activeColor = 'rgba(255,255,255,1)',
}: {
  icon: React.ReactNode;
  value: number;
  setValue: (value: number) => void;
  dark: boolean;
  activeColor?: string;
}) => {
  const sliderRef = useRef<HTMLDivElement>(null);

  const updateValue = (e: React.PointerEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    let y = e.clientY - rect.top;
    y = Math.max(0, Math.min(y, rect.height));
    const percentage = 100 - (y / rect.height) * 100;
    setValue(Math.round(percentage));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    sliderRef.current?.setPointerCapture(e.pointerId);
    updateValue(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.buttons > 0) updateValue(e);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    sliderRef.current?.releasePointerCapture(e.pointerId);
  };

  return (
    <LiquidGlassCard
      ref={sliderRef as any}
      draggable={false}
      borderRadius="36px"
      blurIntensity="xl"
      className="w-full h-full relative cursor-pointer overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      <div 
        className="absolute bottom-0 left-0 w-full bg-white transition-all duration-75"
        style={{ height: `${value}%`, background: activeColor }}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 pointer-events-none">
        <div className="text-white drop-shadow-md text-2xl">
          {icon}
        </div>
      </div>
    </LiquidGlassCard>
  );
};

/* ---- Circular Button ---- */
const CircleButton = ({ 
  icon, isActive, onClick, activeColor = '#0A84FF', inactiveBg = 'rgba(255,255,255,0.1)', activeIconColor = '#fff', inactiveIconColor = '#fff' 
}: any) => (
  <motion.button
    whileTap={{ scale: 0.85 }}
    onClick={onClick}
    className="w-full aspect-square rounded-full flex items-center justify-center transition-colors duration-200 border border-white/5"
    style={{
      background: isActive ? activeColor : inactiveBg,
      color: isActive ? activeIconColor : inactiveIconColor,
      boxShadow: isActive ? 'none' : 'inset 0 1px 2px rgba(255,255,255,0.1)',
    }}
  >
    {icon}
  </motion.button>
);

/* ---- Control Center ---- */
interface ControlCenterProps {
  onClose: () => void;
}

export default function ControlCenter({ onClose }: ControlCenterProps) {
  const [airplane, setAirplane] = useState(false);
  const [rotationLock, setRotationLock] = useState(false);
  const [silentMode, setSilentMode] = useState(false);
  const [flashlight, setFlashlight] = useState(false);

  const { dark, wifi, bluetooth, airdrop, brightness, volume, focusMode, spotifyController, spotifyIsPlaying, spotifyTrack } = useStore((s) => ({
    dark: s.dark,
    wifi: s.wifi,
    bluetooth: s.bluetooth,
    airdrop: s.airdrop,
    brightness: s.brightness,
    volume: s.volume,
    focusMode: s.focusMode,
    spotifyController: (s as any).spotifyController,
    spotifyIsPlaying: (s as any).spotifyIsPlaying,
    spotifyTrack: (s as any).spotifyTrack,
  }));

  const { toggleWIFI, toggleBluetooth, toggleAirdrop, toggleFocus, setBrightness, setVolume } =
    useStore((s) => ({
      toggleWIFI: s.toggleWIFI,
      toggleBluetooth: s.toggleBluetooth,
      toggleAirdrop: s.toggleAirdrop,
      toggleFocus: s.toggleFocus,
      setBrightness: s.setBrightness,
      setVolume: s.setVolume,
    }));

  // Lock body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center font-sans">
      {/* Dynamic Backdrop */}
      <motion.div
        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
        animate={{ opacity: 1, backdropFilter: 'blur(35px) brightness(0.7)' }}
        exit={{ opacity: 0, backdropFilter: 'blur(0px) brightness(1)' }}
        transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
        className="absolute inset-0 bg-black/20"
        onClick={onClose}
      />

      {/* Control Center Container */}
      <motion.div
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.15, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
        className="relative w-full h-full px-5 pt-20 pb-12 flex flex-col pointer-events-none"
      >
        <div className="flex flex-col gap-4 w-full max-w-[340px] mx-auto pointer-events-auto h-[600px]">
           
           {/* ROW 1: Connectivity & Media */}
           <div className="flex gap-4 h-[160px]">
             
             {/* Connectivity Block (2x2) */}
             <LiquidGlassCard draggable={false} borderRadius="36px" blurIntensity="xl" className="flex-1">
               <div className="p-3.5 grid grid-cols-2 grid-rows-2 gap-3 w-full h-full">
                 <CircleButton 
                  icon={<IoAirplane size={22} />} 
                  isActive={airplane} 
                  activeColor="#FF9500" 
                  onClick={() => setAirplane(!airplane)} 
                />
                <CircleButton 
                  icon={<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><path d="M6.5 20C4.01 20 2 17.99 2 15.5c0-2.03 1.37-3.74 3.24-4.27C5.08 10.82 5 10.42 5 10c0-2.76 2.24-5 5-5 1.8 0 3.37.96 4.24 2.4.26-.03.51-.04.76-.04 2.76 0 5 2.24 5 5 0 .11 0 .22-.01.33C21.67 13.24 23 14.73 23 16.5c0 1.93-1.57 3.5-3.5 3.5H6.5zM13 11V8h-2v3H9l3 4 3-4h-2z" /></svg>} 
                  isActive={airdrop} 
                  onClick={toggleAirdrop} 
                />
                <CircleButton 
                  icon={<IoWifi size={20} />} 
                  isActive={wifi} 
                  onClick={toggleWIFI} 
                />
                <CircleButton 
                  icon={<IoBluetooth size={22} />} 
                  isActive={bluetooth} 
                  onClick={toggleBluetooth} 
                />
               </div>
             </LiquidGlassCard>
             
             {/* Media Block */}
             <LiquidGlassCard 
               draggable={false} borderRadius="36px" blurIntensity="xl"
               className="flex-1 cursor-pointer overflow-hidden group"
               onClick={() => {
                 // optionally open spotify window here if needed, but for now it's just a widget
               }}
             >
               <div className="p-4 flex flex-col justify-between relative w-full h-full">
                <div className="flex justify-between items-start">
                   <div className="w-12 h-12 rounded-xl bg-zinc-800 shadow-md flex items-center justify-center overflow-hidden">
                      <img src={spotifyTrack?.coverUrl || "/img/icons/spotify.png"} alt="Spotify" className={`w-full h-full object-cover ${!spotifyTrack ? 'p-2 opacity-80' : ''}`} />
                   </div>
                   {spotifyIsPlaying ? (
                     <BsEarbuds size={18} className="text-[#0A84FF]" />
                   ) : (
                     <BsEarbuds size={18} className="text-white/40" />
                   )}
                </div>
                
                <div className="mt-2 text-center">
                   <h4 className="text-white font-semibold text-sm truncate">{spotifyTrack?.name || 'Not Playing'}</h4>
                   <p className="text-white/50 text-xs truncate">{spotifyTrack?.artist || 'Spotify'}</p>
                </div>
                
                <div className="flex justify-between items-center px-1 mt-3">
                   <motion.button whileTap={{ scale: 0.8 }} className="text-white/80 hover:text-white pointer-events-auto">
                      <BsSkipBackwardFill size={20} />
                   </motion.button>
                   <motion.button 
                     whileTap={{ scale: 0.8 }} 
                     className="text-white hover:text-white pointer-events-auto"
                     onClick={(e) => { e.stopPropagation(); spotifyController?.togglePlay(); }}
                   >
                      {spotifyIsPlaying ? <BsPauseFill size={28} /> : <BsPlayFill size={28} />}
                   </motion.button>
                   <motion.button whileTap={{ scale: 0.8 }} className="text-white/80 hover:text-white pointer-events-auto">
                      <BsSkipForwardFill size={20} />
                   </motion.button>
                </div>
               </div>
             </LiquidGlassCard>
             
           </div>
           
           {/* ROW 2 & 3: Toggles & Sliders */}
           <div className="flex gap-4 h-[160px]">
              
              {/* Left Column */}
              <div className="flex-1 flex flex-col gap-4">
                 
                 {/* Orientation & Silent */}
                 <div className="flex gap-4 h-[72px]">
                    <div className="flex-1 h-full">
                      <CircleButton 
                        icon={<FaLock size={20} />} 
                        isActive={rotationLock} 
                        activeColor="#fff"
                        activeIconColor="#FF3B30"
                        inactiveBg="rgba(0,0,0,0.4)"
                        onClick={() => setRotationLock(!rotationLock)} 
                      />
                    </div>
                    <div className="flex-1 h-full">
                      <CircleButton 
                        icon={silentMode ? <FaBellSlash size={20} /> : <FaBell size={20} />} 
                        isActive={silentMode} 
                        activeColor="#fff"
                        activeIconColor="#FF3B30"
                        inactiveBg="rgba(0,0,0,0.4)"
                        onClick={() => setSilentMode(!silentMode)} 
                      />
                    </div>
                 </div>
                 
                 {/* Focus Mode */}
                 <LiquidGlassCard 
                    draggable={false} borderRadius="32px" blurIntensity="xl"
                    className="flex-1"
                    onClick={toggleFocus}
                    style={{ background: focusMode ? '#fff' : 'transparent' }}
                 >
                   <div className="w-full h-full flex items-center px-5 gap-3 border border-white/5 transition-colors rounded-[32px]">
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center ${focusMode ? 'bg-[#5E5CE6]' : 'bg-transparent'}`}>
                        <FaMoon size={18} color={focusMode ? '#fff' : '#fff'} />
                     </div>
                     <span className={`font-semibold text-[15px] ${focusMode ? 'text-black' : 'text-white'}`}>Focus</span>
                   </div>
                 </LiquidGlassCard>
                 
              </div>
              
              {/* Right Column: Sliders */}
              <div className="flex-1 flex gap-4">
                 <div className="flex-1 h-full">
                    <VerticalSlider 
                       icon={<FaSun />} 
                       value={brightness} 
                       setValue={setBrightness} 
                       dark={dark}
                       activeColor="#fff" 
                    />
                 </div>
                 <div className="flex-1 h-full">
                    <VerticalSlider 
                       icon={<BsEarbuds />} 
                       value={volume} 
                       setValue={setVolume} 
                       dark={dark} 
                       activeColor="#fff"
                    />
                 </div>
              </div>
           </div>
           
           {/* BOTTOM ROW: Quick Actions */}
           <div className="flex justify-between gap-4 mt-2 px-1">
              <div className="w-[60px] h-[60px]">
                 <CircleButton icon={<IoFlashlight size={24} />} isActive={flashlight} onClick={() => setFlashlight(!flashlight)} inactiveBg="rgba(0,0,0,0.4)" activeColor="#fff" activeIconColor="#000" />
              </div>
              <div className="w-[60px] h-[60px]">
                 <CircleButton icon={<IoTimerOutline size={24} />} isActive={false} onClick={() => {}} inactiveBg="rgba(0,0,0,0.4)" />
              </div>
              <div className="w-[60px] h-[60px]">
                 <CircleButton icon={<IoCalculator size={24} />} isActive={false} onClick={() => {}} inactiveBg="rgba(0,0,0,0.4)" />
              </div>
              <div className="w-[60px] h-[60px]">
                 <CircleButton icon={<IoCamera size={24} />} isActive={false} onClick={() => {}} inactiveBg="rgba(0,0,0,0.4)" />
              </div>
           </div>
           
        </div>
      </motion.div>
    </div>
  );
}
