import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../../stores';
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';
import {
  BsWifi,
  BsBluetooth,
  BsBroadcast,
  BsMoonFill,
  BsSunFill,
  BsVolumeUpFill,
  BsFullscreen,
  BsFullscreenExit,
  BsGridFill,
  BsTv,
  BsSliders,
} from 'react-icons/bs';
import { IoIosPlay, IoIosPause } from 'react-icons/io';
import { userConfig } from '../../config/index';

interface DesktopControlCenterProps {
  onClose: () => void;
  btnRef: React.RefObject<HTMLDivElement | null>;
}

const SliderComponent = ({
  icon,
  value,
  setValue,
  dark,
}: {
  icon: React.ReactNode;
  value: number;
  setValue: (value: number) => void;
  dark: boolean;
}) => {
  return (
    <div className="flex items-center gap-3 w-full mt-1">
      <div className="text-gray-600 dark:text-white/60 text-sm flex-shrink-0">{icon}</div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${dark ? 'accent-white' : 'accent-gray-800'}`}
        style={{
          background: dark
            ? `linear-gradient(to right, rgba(255,255,255,0.9) ${value}%, rgba(255,255,255,0.18) ${value}%)`
            : `linear-gradient(to right, rgba(0,0,0,0.6) ${value}%, rgba(0,0,0,0.1) ${value}%)`,
        }}
      />
    </div>
  );
};

export default function DesktopControlCenter({ onClose, btnRef }: DesktopControlCenterProps) {
  const controlCenterRef = useRef<HTMLDivElement>(null);
  const {
    dark,
    wifi,
    bluetooth,
    airdrop,
    fullscreen,
    focusMode,
    brightness,
    volume,
    toggleWIFI,
    toggleBluetooth,
    toggleAirdrop,
    toggleFullScreen,
    toggleFocus,
    setBrightness,
    setVolume,
  } = useStore((s) => ({
    dark: s.dark,
    wifi: s.wifi,
    bluetooth: s.bluetooth,
    airdrop: s.airdrop,
    fullscreen: s.fullscreen,
    focusMode: s.focusMode,
    brightness: s.brightness,
    volume: s.volume,
    toggleWIFI: s.toggleWIFI,
    toggleBluetooth: s.toggleBluetooth,
    toggleAirdrop: s.toggleAirdrop,
    toggleFullScreen: s.toggleFullScreen,
    toggleFocus: s.toggleFocus,
    setBrightness: s.setBrightness,
    setVolume: s.setVolume,
  }));

  // Handle play state for the media player preview
  const [isPlaying, setIsPlaying] = React.useState(false);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        controlCenterRef.current &&
        !controlCenterRef.current.contains(event.target as Node) &&
        (!btnRef.current || !btnRef.current.contains(event.target as Node))
      ) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, btnRef]);

  return (
    <LiquidGlassCard
      ref={controlCenterRef}
      draggable={false}
      blurIntensity="xl"
      borderRadius="24px"
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.8 }}
      className="fixed top-[44px] right-2.5 w-[320px] text-gray-900 dark:text-white select-none z-[9999] shadow-2xl"
    >
      <div className="p-2.5 grid grid-cols-4 gap-2.5 w-full h-full">
      {/* 2x2 Grid - Connectivity */}
      <div className="cc-grid col-span-2 row-span-2 p-2.5 flex flex-col justify-around gap-1 cursor-default">
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleWIFI}
            className={`w-[26px] h-[26px] rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              wifi ? 'bg-[#007AFF] text-white' : 'bg-black/10 dark:bg-white/10 text-black/70 dark:text-white/70'
            }`}
          >
            <BsWifi size={14} />
          </button>
          <div>
            <div className="text-[11px] font-medium leading-none">Wi-Fi</div>
            <div className="text-[9px] text-gray-500 dark:text-white/55 leading-tight mt-0.5">
              {wifi ? 'Connected' : 'Off'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleBluetooth}
            className={`w-[26px] h-[26px] rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              bluetooth ? 'bg-[#007AFF] text-white' : 'bg-black/10 dark:bg-white/10 text-black/70 dark:text-white/70'
            }`}
          >
            <BsBluetooth size={14} />
          </button>
          <div>
            <div className="text-[11px] font-medium leading-none">Bluetooth</div>
            <div className="text-[9px] text-gray-500 dark:text-white/55 leading-tight mt-0.5">
              {bluetooth ? 'On' : 'Off'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleAirdrop}
            className={`w-[26px] h-[26px] rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              airdrop ? 'bg-[#007AFF] text-white' : 'bg-black/10 dark:bg-white/10 text-black/70 dark:text-white/70'
            }`}
          >
            <BsBroadcast size={14} />
          </button>
          <div>
            <div className="text-[11px] font-medium leading-none">AirDrop</div>
            <div className="text-[9px] text-gray-500 dark:text-white/55 leading-tight mt-0.5">
              {airdrop ? 'Contacts' : 'Off'}
            </div>
          </div>
        </div>
      </div>

      {/* Focus Mode */}
      <div className="cc-grid col-span-2 p-2 flex flex-col justify-center gap-2">
        <div
          onClick={toggleFocus}
          className="flex items-center gap-2 cursor-pointer w-full"
        >
          <div
            className={`w-[26px] h-[26px] rounded-full flex items-center justify-center transition-colors ${
              focusMode ? 'bg-[#5856D6] text-white' : 'bg-black/10 dark:bg-white/10 text-black/70 dark:text-white/70'
            }`}
          >
            <BsMoonFill size={12} />
          </div>
          <div>
            <div className="text-[11px] font-medium leading-none">Focus</div>
            <div className="text-[9px] text-gray-500 dark:text-white/55 leading-tight mt-0.5">
              {focusMode ? 'DND' : 'Off'}
            </div>
          </div>
        </div>
      </div>

      {/* Keyboard & Fullscreen */}
      <div className="cc-grid flex flex-col items-center justify-center p-2 cursor-pointer">
        <BsSunFill size={16} className="text-gray-700 dark:text-white/80" />
        <span className="text-[9px] text-center text-gray-500 dark:text-white/60 mt-1 leading-tight">Keyboard</span>
      </div>

      <div
        onClick={() => toggleFullScreen(!fullscreen)}
        className="cc-grid flex flex-col items-center justify-center p-2 cursor-pointer"
      >
        {fullscreen ? (
          <BsFullscreenExit size={14} className="text-gray-700 dark:text-white/80" />
        ) : (
          <BsFullscreen size={14} className="text-gray-700 dark:text-white/80" />
        )}
        <span className="text-[9px] text-center text-gray-500 dark:text-white/60 mt-1 leading-tight">
          {fullscreen ? 'Window' : 'Fullscreen'}
        </span>
      </div>

      {/* Stage Manager & Screen Mirroring */}
      <div className="cc-grid flex flex-col items-center justify-center p-2 cursor-pointer">
        <BsGridFill size={15} className="text-gray-700 dark:text-white/80" />
        <span className="text-[9px] text-center text-gray-500 dark:text-white/60 mt-1 leading-tight">Stage Mgr</span>
      </div>

      <div className="cc-grid flex flex-col items-center justify-center p-2 cursor-pointer">
        <BsTv size={15} className="text-gray-700 dark:text-white/80" />
        <span className="text-[9px] text-center text-gray-500 dark:text-white/60 mt-1 leading-tight">Mirroring</span>
      </div>

      {/* Display Slider */}
      <div className="cc-grid col-span-4 p-2 px-2.5 flex flex-col justify-center gap-0.5">
        <span className="text-[10px] font-medium text-gray-500 dark:text-white/60 leading-none">Display</span>
        <SliderComponent
          icon={<BsSunFill size={12} />}
          value={brightness}
          setValue={setBrightness}
          dark={dark}
        />
      </div>

      {/* Sound Slider */}
      <div className="cc-grid col-span-4 p-2 px-2.5 flex flex-col justify-center gap-0.5">
        <span className="text-[10px] font-medium text-gray-500 dark:text-white/60 leading-none">Sound</span>
        <SliderComponent
          icon={<BsVolumeUpFill size={13} />}
          value={volume}
          setValue={setVolume}
          dark={dark}
        />
      </div>

      {/* Now Playing Widget */}
      <div className="cc-grid col-span-4 p-2 px-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-green-500/20 border border-green-500/10 flex items-center justify-center flex-shrink-0">
            <BsSunFill size={18} className="text-[#1ED760]" />
          </div>
          <div className="overflow-hidden flex flex-col justify-center">
            <span className="text-[11px] font-semibold truncate leading-normal text-gray-800 dark:text-white/90">
              {userConfig.spotify.playlistName}
            </span>
            <span className="text-[9px] text-gray-500 dark:text-white/55 leading-none mt-0.5">
              Spotify Playlist
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-7 h-7 rounded-full bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20 active:scale-95 flex items-center justify-center cursor-pointer transition-all flex-shrink-0"
        >
          {isPlaying ? <IoIosPause size={14} /> : <IoIosPlay size={14} className="ml-0.5" />}
        </button>
      </div>

      {/* Footer */}
      <div className="col-span-4 flex items-center justify-center py-0.5">
        <button className="flex items-center gap-1.5 bg-transparent border-0 text-[10px] text-gray-500 dark:text-white/40 hover:text-gray-700 dark:hover:text-white/60 cursor-pointer focus:outline-none">
          <BsSliders size={10} />
          <span>Edit Controls</span>
        </button>
      </div>
      </div>
    </LiquidGlassCard>
  );
}
