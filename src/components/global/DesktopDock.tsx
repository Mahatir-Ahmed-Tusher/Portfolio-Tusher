import { useState, useEffect, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useAnimationFrame,
  type MotionValue,
} from 'framer-motion';
import { BsFilePdf, BsStickyFill, BsLinkedin, BsCalendar, BsGithub } from 'react-icons/bs';
import { IoIosCall, IoIosMail } from 'react-icons/io';
import { FaLink, FaEnvelope, FaPaw } from 'react-icons/fa';
import ResumeViewer from './ResumeViewer';
import SpotifyPlayer from './SpotifyPlayer';
import { userConfig } from '../../config/index';
import { useWindowSize } from '../../hooks/useWindowSize';

/* ---- Framer Motion Dock Hover Animation ---- */
const useDockHoverAnimation = (
  mouseX: MotionValue<number | null>,
  ref: React.RefObject<HTMLElement | null>,
  dockSize: number,
  dockMag: number
) => {
  const distanceLimit = dockSize * 6;
  const distanceInput = [
    -distanceLimit,
    -distanceLimit / (dockMag * 0.65),
    -distanceLimit / (dockMag * 0.85),
    0,
    distanceLimit / (dockMag * 0.85),
    distanceLimit / (dockMag * 0.65),
    distanceLimit,
  ];
  const widthOutput = [
    dockSize,
    dockSize * (dockMag * 0.55),
    dockSize * (dockMag * 0.75),
    dockSize * dockMag,
    dockSize * (dockMag * 0.75),
    dockSize * (dockMag * 0.55),
    dockSize,
  ];
  const beyondTheDistanceLimit = distanceLimit + 1;
  const distance = useMotionValue(beyondTheDistanceLimit);
  const widthPX = useSpring(
    useTransform(distance, distanceInput, widthOutput),
    { stiffness: 1700, damping: 90 }
  );
  const width = useTransform(widthPX, (w) => `${w / 16}rem`);

  useAnimationFrame(() => {
    const el = ref.current;
    const mouseXVal = mouseX.get();
    if (el && mouseXVal !== null) {
      const rect = el.getBoundingClientRect();
      const imgCenterX = rect.left + rect.width / 2;
      distance.set(mouseXVal - imgCenterX);
      return;
    }
    distance.set(beyondTheDistanceLimit);
  });

  return { width, widthPX };
};

/* ---- DockItem Component ---- */
interface DockItemProps {
  id: string;
  label: string;
  imgSrc: string;
  mouseX: MotionValue<number | null>;
  onClick: () => void;
  isActive: boolean;
  dockSize: number;
  dockMag: number;
  isBouncing: boolean;
  scale?: number;
}

function DockItem({
  id,
  label,
  imgSrc,
  mouseX,
  onClick,
  isActive,
  dockSize,
  dockMag,
  isBouncing,
  scale = 1,
}: DockItemProps) {
  const imgRef = useRef<HTMLDivElement & HTMLImageElement>(null);
  const { width } = useDockHoverAnimation(mouseX, imgRef, dockSize, dockMag);
  const { winWidth } = useWindowSize();
  const [showTooltip, setShowTooltip] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);
  const wasActive = useRef(isActive);

  useEffect(() => {
    if (wasActive.current && !isActive) {
      setIsReceiving(true);
      const timer = setTimeout(() => setIsReceiving(false), 350);
      return () => clearTimeout(timer);
    }
    wasActive.current = isActive;
  }, [isActive]);

  return (
    <li
      className={`relative flex flex-col items-center justify-end mb-1 mx-1.5 ${isBouncing ? 'dock-bounce' : ''} ${isReceiving ? 'dock-receive' : ''}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      style={{ transition: isBouncing ? 'none' : undefined }}
    >
      {/* Tooltip */}
      {showTooltip && (
        <div className="dock-tooltip" style={{ display: 'block' }}>
          {label}
        </div>
      )}

      {/* App Icon / Image */}
      <motion.img
        ref={imgRef as any}
        src={imgSrc}
        alt={label}
        title={label}
        draggable={false}
        onClick={onClick}
        className="cursor-pointer"
        style={
          winWidth < 640
            ? { width: dockSize, height: dockSize, borderRadius: '22.5%', objectFit: 'cover' as any, scale }
            : { width, height: width, borderRadius: '22.5%', objectFit: 'cover' as any, willChange: 'width, height', scale }
        }
      />

      {/* Shadow beneath icon */}
      <div
        aria-hidden
        style={{
          width: '60%',
          height: 4,
          margin: '1px auto 0',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(0,0,0,0.28) 0%, transparent 80%)',
          filter: 'blur(2px)',
          pointerEvents: 'none',
        }}
      />

      {/* Active indicator dot */}
      <motion.div
        animate={
          isActive
            ? { scale: [1, 1.5, 1], opacity: [0.85, 1, 0.85] }
            : { scale: 0, opacity: 0 }
        }
        transition={
          isActive
            ? { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.15 }
        }
        style={{
          width: 4,
          height: 4,
          margin: '1px auto 0',
          borderRadius: '50%',
          backgroundColor: 'rgba(255,255,255,0.9)',
          boxShadow: '0 0 6px rgba(255,255,255,0.5)',
        }}
      />
    </li>
  );
}

/* ---- Main DesktopDock ---- */
interface DesktopDockProps {
  onTerminalClick: () => void;
  onNotesClick: () => void;
  onGitHubClick: () => void;
  onContactClick: () => void;
  onBearClick: () => void;
  onChatClick: () => void;
  activeApps: {
    terminal: boolean;
    notes: boolean;
    github: boolean;
    resume: boolean;
    spotify: boolean;
    bear: boolean;
    imessage: boolean;
  };
}

const DOCK_SIZE = 58;
const DOCK_MAG = 1.6;

const DesktopDock = ({
  onTerminalClick,
  onNotesClick,
  onGitHubClick,
  onContactClick,
  onBearClick,
  onChatClick,
  activeApps,
}: DesktopDockProps) => {
  const [showResume, setShowResume] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const [showLinksPopup, setShowLinksPopup] = useState(false);
  const [bouncingApp, setBouncingApp] = useState<string | null>(null);
  const mouseX = useMotionValue<number | null>(null);
  const linksPopupRef = useRef<HTMLDivElement>(null);

  const triggerBounce = (id: string) => {
    setBouncingApp(id);
    setTimeout(() => setBouncingApp(null), 700);
  };

  const handleLinksClick = () => setShowLinksPopup(!showLinksPopup);
  const handleCalendarClick = () => window.open(userConfig.contact.calendly, '_blank');

  const handleSpotifyClick = () => {
    triggerBounce('spotify');
    setShowSpotify(true);
  };

  const handleResumeClick = () => {
    triggerBounce('resume');
    setShowResume(true);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (linksPopupRef.current && !linksPopupRef.current.contains(event.target as Node)) {
        setShowLinksPopup(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const appIcons = [
    {
      id: 'spotify', label: 'Spotify Playlist', imgSrc: '/icons/spotify.png',
      active: activeApps.spotify,
      onClick: handleSpotifyClick,
      scale: 0.85,
    },
    {
      id: 'bear', label: 'Bear Notes', imgSrc: '/icons/bear.png',
      active: activeApps.bear,
      onClick: () => { triggerBounce('bear'); onBearClick(); },
    },
    {
      id: 'notes', label: 'Resume Notes', imgSrc: '/icons/notes.png',
      active: activeApps.notes,
      onClick: () => { triggerBounce('notes'); onNotesClick(); },
    },
    {
      id: 'resume', label: 'View Resume', imgSrc: '/icons/folder-generic.png',
      active: activeApps.resume,
      onClick: handleResumeClick,
    },
    {
      id: 'calendar', label: 'Schedule a Call', imgSrc: '/icons/calendar.png',
      active: false,
      onClick: handleCalendarClick,
    },
    {
      id: 'github', label: 'My Projects', imgSrc: '/icons/github.png',
      active: activeApps.github,
      onClick: () => { triggerBounce('github'); onGitHubClick(); },
    },
    {
      id: 'imessage', label: 'Messages', imgSrc: '/icons/imessage.png',
      active: activeApps.imessage,
      onClick: () => { triggerBounce('imessage'); onChatClick(); },
    },
  ];

  const contactIcons = [
    {
      id: 'email', label: 'Contact', imgSrc: '/icons/mail.png',
      active: false,
      onClick: onContactClick,
    },
    {
      id: 'links', label: 'Contact Links', imgSrc: '/icons/safari.png',
      active: false,
      onClick: handleLinksClick,
    },
    {
      id: 'terminal', label: 'Terminal', imgSrc: '/icons/terminal.png',
      active: activeApps.terminal,
      onClick: () => { triggerBounce('terminal'); onTerminalClick(); },
    },
  ];

  return (
    <>
      <nav aria-label="Dock" className="fixed bottom-2 left-0 right-0 hidden md:flex justify-center z-50">
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 0.8 }}
          className="relative"
        >
          {/* Ambient glow beneath dock */}
          <div
            aria-hidden
            style={{
              position: 'absolute',
              bottom: -8,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '70%',
              height: 28,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(180,200,255,0.22) 0%, rgba(120,160,255,0.10) 60%, transparent 100%)',
              filter: 'blur(10px)',
              pointerEvents: 'none',
              zIndex: -1,
            }}
          />

          <ul
            className="flex items-end px-2.5 lg-dock-bar"
            onMouseMove={(e) => mouseX.set(e.nativeEvent.x)}
            onMouseLeave={() => mouseX.set(null)}
            style={{
              height: `${(DOCK_SIZE + 15) / 16}rem`,
              padding: '4px 10px',
              listStyle: 'none',
              margin: 0,
            }}
            role="menubar"
          >
            {appIcons.map((item) => (
              <DockItem
                key={item.id}
                id={item.id}
                label={item.label}
                imgSrc={item.imgSrc}
                mouseX={mouseX}
                onClick={item.onClick}
                isActive={item.active}
                dockSize={DOCK_SIZE}
                dockMag={DOCK_MAG}
                isBouncing={bouncingApp === item.id}
                scale={(item as any).scale}
              />
            ))}



            {contactIcons.map((item) => (
              <DockItem
                key={item.id}
                id={item.id}
                label={item.label}
                imgSrc={item.imgSrc}
                mouseX={mouseX}
                onClick={item.onClick}
                isActive={item.active}
                dockSize={DOCK_SIZE}
                dockMag={DOCK_MAG}
                isBouncing={bouncingApp === item.id}
              />
            ))}
          </ul>

          {/* Links popup */}
          {showLinksPopup && (
            <div
              ref={linksPopupRef}
              className="absolute bottom-20 left-1/2 transform -translate-x-1/2 menu-box p-4 shadow-xl min-w-[160px]"
            >
              <div className="grid grid-cols-1 gap-y-2">
                <a
                  href={userConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors text-sm"
                >
                  <BsLinkedin size={18} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={userConfig.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors text-sm"
                >
                  <BsGithub size={18} />
                  <span>GitHub</span>
                </a>
                <a
                  href={`mailto:${userConfig.contact.email}`}
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors text-sm"
                >
                  <FaEnvelope size={18} />
                  <span>Email</span>
                </a>
                <a
                  href={`tel:${userConfig.contact.phone}`}
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors text-sm"
                >
                  <IoIosCall size={18} />
                  <span>Call</span>
                </a>
              </div>
            </div>
          )}
        </motion.div>
      </nav>

      <ResumeViewer isOpen={showResume} onClose={() => setShowResume(false)} />
      <SpotifyPlayer
        isOpen={showSpotify}
        onClose={() => setShowSpotify(false)}
        playlistId={userConfig.spotify.playlistId}
      />
    </>
  );
};

export default DesktopDock;
