import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../stores';
import StatusBar from './StatusBar';
import MobileDock from '../global/MobileDock';
import CalendarWidget from '../global/CalendarWidget';
import WeatherWidget from '../global/WeatherWidget';
import ControlCenter from './ControlCenter';
import NotificationCenter from './NotificationCenter';
import { userConfig } from '../../config/index';

interface MobileLayoutProps {
  currentBgUrl: string;
  onTerminalClick: () => void;
  onNotesClick: () => void;
  onGitHubClick: () => void;
  onResumeClick: () => void;
  onContactClick: () => void;
  onSpotifyClick: () => void;
  onBearClick: () => void;
  onChatClick: () => void;
  onOpenSpotlight: () => void;
  onOpenMissionControl: () => void;
  onShowTutorial: () => void;
  activeApps: {
    terminal: boolean;
    notes: boolean;
    github: boolean;
    resume: boolean;
    spotify: boolean;
    bear: boolean;
  };
}

export default function MobileLayout({
  onTerminalClick,
  onNotesClick,
  onGitHubClick,
  onResumeClick,
  onContactClick,
  onSpotifyClick,
  onBearClick,
  onChatClick,
  onOpenSpotlight,
  onOpenMissionControl,
  onShowTutorial,
  activeApps,
  currentBgUrl,
}: MobileLayoutProps) {
  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  const { dark, brightness } = useStore((s) => ({
    dark: s.dark,
    brightness: s.brightness,
  }));

  // Use the same shared background from AppLayout
  const bgUrl = currentBgUrl;

  const bgStyle: React.CSSProperties = {
    backgroundImage: `url("${bgUrl}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: `brightness(${brightness * 0.5 + 50}%)`,
    transition: 'filter 0.3s ease',
  };

  const handleCalendarClick = () => {
    window.open(userConfig.contact.calendly, '_blank');
  };

  const handleGitHubProfileClick = () => {
    window.open(userConfig.social.github, '_blank');
  };

  const handleLinkedInProfileClick = () => {
    window.open(userConfig.social.linkedin, '_blank');
  };

  const isAnyAppOpen = Object.values(activeApps).some((v) => v);

  // App Grid items representing real functional elements of your website
  const gridItems = [
    {
      id: 'spotify',
      label: 'Spotify',
      img: '/icons/spotify.webp',
      onClick: onSpotifyClick,
    },
    {
      id: 'contact',
      label: 'Contact',
      img: '/img/icons/mail.png',
      onClick: onContactClick,
      scale: 'scale-[1.2]',
    },
    {
      id: 'bear',
      label: 'Bear Notes',
      img: '/icons/bear.png',
      onClick: onBearClick,
      scale: 'scale-[1.2]',
    },
    {
      id: 'resume-notes',
      label: 'Resume Notes',
      img: '/icons/notes.png',
      onClick: onNotesClick,
      scale: 'scale-[1.2]',
    },
    {
      id: 'tour',
      label: 'Welcome Tour',
      img: '/img/icons/siri.png',
      onClick: onShowTutorial,
      scale: 'scale-[1.2]',
    },

    {
      id: 'schedule',
      label: 'Schedule Call',
      img: '/img/icons/calendar.png',
      onClick: handleCalendarClick,
      scale: 'scale-[1.2]',
    },
    {
      id: 'github-profile',
      label: 'GitHub Profile',
      img: '/img/icons/github.png',
      onClick: handleGitHubProfileClick,
      scale: 'scale-[1.2]',
    },
    {
      id: 'linkedin-profile',
      label: 'LinkedIn',
      img: '/icons/linkedin.png',
      onClick: handleLinkedInProfileClick,
    },
  ];

  return (
    <div className="w-screen h-screen overflow-hidden relative select-none" style={bgStyle}>
      <StatusBar
        isAppOpen={isAnyAppOpen}
        onLeftTap={() => setShowNotificationCenter(true)}
        onRightTap={() => setShowControlCenter(true)}
      />

      {/* Invisible Touch / Swipe Zones for Top Down gestures */}
      <div
        className="fixed top-0 left-0 w-1/2 h-12 z-[9990] pointer-events-auto"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          (e.target as any).startY = touch.clientY;
        }}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          const startY = (e.target as any).startY;
          if (startY !== undefined && touch.clientY - startY > 20) {
            setShowNotificationCenter(true);
            (e.target as any).startY = undefined;
          }
        }}
      />
      <div
        className="fixed top-0 right-0 w-1/2 h-12 z-[9990] pointer-events-auto"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          (e.target as any).startY = touch.clientY;
        }}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          const startY = (e.target as any).startY;
          if (startY !== undefined && touch.clientY - startY > 20) {
            setShowControlCenter(true);
            (e.target as any).startY = undefined;
          }
        }}
      />

      {/* Control Center Overlay */}
      <AnimatePresence>
        {showControlCenter && <ControlCenter onClose={() => setShowControlCenter(false)} />}
      </AnimatePresence>

      {/* Notification Center Overlay */}
      <NotificationCenter
        show={showNotificationCenter}
        onClose={() => setShowNotificationCenter(false)}
      />

      {/* Main Home Screen Grid */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="absolute inset-0 flex flex-col pt-16 pb-28 px-4"
      >
        <div className="flex-1 overflow-y-auto no-scrollbar pt-4">
          <div className="max-w-[400px] mx-auto w-full">
            {/* iOS style Widgets */}
            <div className="flex flex-row gap-4 w-full mb-8">
              <div className="flex-1 aspect-[4/3] flex">
                <WeatherWidget compact={true} />
              </div>
              <div className="flex-1 aspect-[4/3] flex">
                <CalendarWidget compact={true} />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-x-4 gap-y-7 w-full">
            {gridItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={item.onClick}
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.05 }}
                className="flex flex-col items-center justify-start cursor-pointer focus:outline-none group"
              >
                <img
                  src={item.img}
                  alt={item.label}
                  className={`w-[60px] h-[60px] object-cover rounded-[14px] shadow-md select-none pointer-events-none transition-transform duration-200 group-hover:shadow-lg ${item.scale || ''}`}
                />
                <span className="text-white text-[11px] font-medium tracking-wide mt-1.5 drop-shadow-md text-center line-clamp-1 w-full px-0.5 transition-colors group-hover:text-gray-200">
                  {item.label}
                </span>
              </motion.button>
            ))}
          </div>
          </div>
        </div>

        {/* Mobile Dock with core apps */}
        <MobileDock
          onGitHubClick={onGitHubClick}
          onNotesClick={onNotesClick}
          onResumeClick={onResumeClick}
          onTerminalClick={onTerminalClick}
          onChatClick={onChatClick}
        />
      </motion.div>
    </div>
  );
}
