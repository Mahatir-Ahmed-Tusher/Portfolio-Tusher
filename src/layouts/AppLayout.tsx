import { useEffect, useReducer, useState, Suspense, lazy } from 'react';
import Spotlight from '../components/global/Spotlight';
import CalendarWidget from '../components/global/CalendarWidget';
import WeatherWidget from '../components/global/WeatherWidget';
import MacToolbar from '../components/global/MacToolbar';
import MobileLayout from '../components/mobile/MobileLayout';
import DesktopDock from '../components/global/DesktopDock';
import type { Section as NotesSection } from '../components/global/NotesApp';
import MissionControl from '../components/global/MissionControl';
import ContactWidget from '../components/global/ContactWidget';
import WelcomeTour from '../components/global/WelcomeTour';
import { useWindowSize } from '../hooks/useWindowSize';
import DynamicIsland from '../components/global/DynamicIsland';
import SpotifyPlayer from '../components/global/SpotifyPlayer';
import { userConfig } from '../config/index';
import LockScreen from '../components/global/LockScreen';

// Lazy load heavy applications
const MacTerminal = lazy(() => import('../components/global/MacTerminal'));
const NotesApp = lazy(() => import('../components/global/NotesApp'));
const GitHubViewer = lazy(() => import('../components/global/GitHubViewer'));
const ResumeViewer = lazy(() => import('../components/global/ResumeViewer'));
const BearApp = lazy(() => import('../components/global/BearApp'));
const IMessageChat = lazy(() => import('../components/mobile/iMessageChat'));
const DesktopIMessage = lazy(() => import('../components/global/DesktopIMessage'));

interface AppLayoutProps {
  initialBg: string;
  backgroundMap: Record<string, string>;
}

type TutorialStep = {
  title: string;
  content: string;
  action?: () => void;
  buttonText?: string;
};

const mobileBackgrounds = [
  '/wallpapers/for mobile/milky-way.webp',
  '/wallpapers/for mobile/spiderman-iron.webp',
  '/wallpapers/for mobile/cutee.jpg',
  '/wallpapers/for mobile/neon.webp',
];

export default function Desktop({ initialBg, backgroundMap }: AppLayoutProps) {
  const [currentBg, setCurrentBg] = useState<string>(initialBg);
  const [currentMobileBg, setCurrentMobileBg] = useState<string>(mobileBackgrounds[0]);
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const { isMobile } = useWindowSize();

  type App = 'terminal' | 'notes' | 'github' | 'resume' | 'spotify' | 'bear' | 'imessage';
  type State = { windows: Record<App, boolean> };
  type Action = { type: 'OPEN' | 'CLOSE' | 'TOGGLE'; app: App } | { type: 'CLOSE_ALL' };

  const reducer = (state: State, action: Action): State => {
    switch (action.type) {
      case 'OPEN':
        return { windows: { ...state.windows, [action.app]: true } };
      case 'CLOSE':
        return { windows: { ...state.windows, [action.app]: false } };
      case 'TOGGLE':
        return { windows: { ...state.windows, [action.app]: !state.windows[action.app] } };
      case 'CLOSE_ALL':
        return { windows: { terminal: false, notes: false, github: false, resume: false, spotify: false, bear: false, imessage: false } };
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, {
    windows: { terminal: false, notes: false, github: false, resume: false, spotify: false, bear: true, imessage: false },
  });
  const [showTutorial, setShowTutorial] = useState(false);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isMissionControlOpen, setIsMissionControlOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [notesSection, setNotesSection] = useState<NotesSection | undefined>(undefined);
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

  const activeApps = state.windows;

  useEffect(() => {
    const lastBg = localStorage.getItem('lastBackground');
    const lastMobileBg = localStorage.getItem('lastMobileBackground');
    const hasCompletedTutorial = localStorage.getItem('hasCompletedTutorial') === 'true';

    if (lastBg === initialBg) {
      const bgKeys = Object.keys(backgroundMap);
      const availableBgs = bgKeys.filter((bg) => bg !== lastBg);
      const newBg =
        availableBgs[Math.floor(Math.random() * availableBgs.length)];
      setCurrentBg(newBg);
    }

    // Pick a new random mobile bg different from the last saved one to shuffle on refresh
    const availableMobileBgs = lastMobileBg && mobileBackgrounds.includes(lastMobileBg)
      ? mobileBackgrounds.filter((bg) => bg !== lastMobileBg)
      : mobileBackgrounds;
    const randomMobileBg = availableMobileBgs[Math.floor(Math.random() * availableMobileBgs.length)];
    setCurrentMobileBg(randomMobileBg);
    localStorage.setItem('lastMobileBackground', randomMobileBg);

    // Only show tutorial if user hasn't completed it before
    if (!hasCompletedTutorial) {
      setShowTutorial(true);
    }

    localStorage.setItem('lastBackground', currentBg);
  }, [initialBg, backgroundMap]);



  // Add this function to reset tutorial
  const resetTutorial = () => {
    setShowTutorial(true);
    localStorage.setItem('hasCompletedTutorial', 'false');
  };

  // Helper actions for Spotlight
  const openNotesSection = (section: NotesSection) => {
    setNotesSection(section);
    handleAppOpen('notes');
  };
  const closeAllWindows = () => dispatch({ type: 'CLOSE_ALL' });
  const shuffleBackground = () => {
    if (isMobile) {
      const availableBgs = mobileBackgrounds.filter((bg) => bg !== currentMobileBg);
      const newBg = availableBgs[Math.floor(Math.random() * availableBgs.length)];
      setCurrentMobileBg(newBg);
      localStorage.setItem('lastMobileBackground', newBg);
    } else {
      const bgKeys = Object.keys(backgroundMap);
      const availableBgs = bgKeys.filter((bg) => bg !== currentBg);
      const newBg = availableBgs[Math.floor(Math.random() * availableBgs.length)];
      setCurrentBg(newBg);
      localStorage.setItem('lastBackground', newBg);
    }
  };

  const openProjectById = (id: string) => {
    setSelectedProjectId(id);
    handleAppOpen('github');
  };

  const handleAppOpen = (app: App) => {
    if (app === 'bear') {
      window.dispatchEvent(new CustomEvent('force-open-bear'));
    }
    dispatch({ type: 'OPEN', app });
  };
  const handleAppClose = (app: App) => dispatch({ type: 'CLOSE', app });

  // Global listener for opening apps (e.g. from Dynamic Island)
  useEffect(() => {
    const handleOpenApp = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.app) {
        dispatch({ type: 'OPEN', app: customEvent.detail.app });
      }
    };
    window.addEventListener('open-app', handleOpenApp);
    return () => window.removeEventListener('open-app', handleOpenApp);
  }, []);

  // Delay opening of Resume Notes by 2.5 seconds after Bear opens, but only on desktop
  useEffect(() => {
    if (activeApps.bear) {
      const timer = setTimeout(() => {
        // Strictly prevent opening on mobile environments
        if (!isMobile) {
          dispatch({ type: 'OPEN', app: 'notes' });
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [activeApps.bear, isMobile]);

  if (isLocked) {
    return (
      <LockScreen
        isMobile={isMobile}
        wallpaper={isMobile ? currentMobileBg : backgroundMap[currentBg]}
        onUnlock={() => setIsLocked(false)}
      />
    );
  }

  return (
    <div className='relative w-screen h-screen overflow-hidden'>
      {isMobile && <DynamicIsland />}
      {isMobile ? (
        <MobileLayout
          currentBgUrl={currentMobileBg}
          onTerminalClick={() => handleAppOpen('terminal')}
          onNotesClick={() => handleAppOpen('notes')}
          onGitHubClick={() => handleAppOpen('github')}
          onResumeClick={() => handleAppOpen('resume')}
          onContactClick={() => setIsContactOpen(true)}
          onSpotifyClick={() => handleAppOpen('spotify')}
          onBearClick={() => handleAppOpen('bear')}
          onChatClick={() => handleAppOpen('imessage')}
          onOpenSpotlight={() => setIsSpotlightOpen(true)}
          onOpenMissionControl={() => setIsMissionControlOpen(true)}
          onShowTutorial={resetTutorial}
          activeApps={activeApps}
        />
      ) : (
        <>
          <div
            className='absolute inset-0 bg-cover bg-center'
            style={{ backgroundImage: `url(${backgroundMap[currentBg]})` }}
          />

          <div className='relative z-10'>
            <MacToolbar 
              onShowTutorial={resetTutorial}
              onOpenSpotlight={() => setIsSpotlightOpen(true)}
              onOpenMissionControl={() => setIsMissionControlOpen(true)}
              onOpenContact={() => setIsContactOpen(true)}
              onCloseAllWindows={closeAllWindows}
              onShuffleBackground={shuffleBackground}
              onOpenAdmin={() => { window.location.href = '/admin'; }}
              onLockScreen={() => setIsLocked(true)}
            />
          </div>

          {/* Desktop-pinned widgets */}
          <div className="fixed top-12 left-4 z-0 flex flex-row items-stretch gap-4 pointer-events-none hidden md:flex">
            <div className="pointer-events-auto flex">
              <CalendarWidget compact={false} />
            </div>
            <div className="pointer-events-auto flex">
              <WeatherWidget compact={false} />
            </div>
          </div>

          <div className='relative z-0 flex items-center justify-center h-[calc(100vh-1.5rem)] pt-6'>
          </div>

          <DesktopDock
            onTerminalClick={() => {
              handleAppOpen('terminal');
            }}
            onNotesClick={() => {
              handleAppOpen('notes');
            }}
            onGitHubClick={() => {
              handleAppOpen('github');
            }}
            onContactClick={() => setIsContactOpen(true)}
            onBearClick={() => {
              handleAppOpen('bear');
            }}
            onChatClick={() => handleAppOpen('imessage')}
            activeApps={activeApps}
          />
        </>
      )}

      {/* App Overlays */}
      <Suspense fallback={null}>
        <BearApp isOpen={state.windows.bear} isMobile={isMobile} onClose={() => {
          handleAppClose('bear');
        }} />
        <NotesApp isOpen={state.windows.notes} onClose={() => {
          handleAppClose('notes');
        }} section={notesSection} />
        <GitHubViewer isOpen={state.windows.github} onClose={() => {
          handleAppClose('github');
        }} selectedProjectId={selectedProjectId} />
        <ResumeViewer isOpen={state.windows.resume} onClose={() => {
          handleAppClose('resume');
        }} />
        <SpotifyPlayer isOpen={state.windows.spotify} onClose={() => {
          handleAppClose('spotify');
        }} playlistId={userConfig.spotify.playlistId} />
        <MacTerminal isOpen={state.windows.terminal} onClose={() => {
          handleAppClose('terminal');
        }} />
      </Suspense>
      <Spotlight
        isOpen={isSpotlightOpen}
        onClose={() => setIsSpotlightOpen(false)}
        actions={{
          openTerminal: () => handleAppOpen('terminal'),
          openNotes: () => handleAppOpen('notes'),
          openContact: () => setIsContactOpen(true),
          openNotesSection: (s) => openNotesSection(s as NotesSection),
          openGitHub: () => handleAppOpen('github'),
          openResume: () => handleAppOpen('resume'),
          showTutorial: resetTutorial,
          closeAllWindows,
          shuffleBackground,
          openProjectById,
        }}
      />
      <WelcomeTour
        open={showTutorial}
        onClose={() => { setShowTutorial(false); localStorage.setItem('hasCompletedTutorial', 'true'); }}
        actions={{
          openSpotlight: () => setIsSpotlightOpen(true),
          openMissionControl: () => setIsMissionControlOpen(true),
          openNotes: () => handleAppOpen('notes'),
          openGitHub: () => handleAppOpen('github'),
          openContact: () => setIsContactOpen(true),
          closeAll: closeAllWindows,
        }}
      />
      <ContactWidget open={isContactOpen} onClose={() => setIsContactOpen(false)} />
      <MissionControl
        isOpen={isMissionControlOpen}
        onClose={() => setIsMissionControlOpen(false)}
        activeApps={activeApps}
        onAppClick={(app) => handleAppOpen(app)}
        onAppClose={(app) => handleAppClose(app)}
      />
      <Suspense fallback={null}>
        <IMessageChat isOpen={state.windows.imessage && isMobile} onClose={() => handleAppClose('imessage')} />
        <DesktopIMessage isOpen={state.windows.imessage && !isMobile} onClose={() => handleAppClose('imessage')} />
      </Suspense>
    </div>
  );
}
