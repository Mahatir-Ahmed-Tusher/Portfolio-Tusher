import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// @ts-ignore
import dracula from "react-syntax-highlighter/dist/cjs/styles/prism/dracula.js";
// @ts-ignore
import prism from "react-syntax-highlighter/dist/cjs/styles/prism/prism.js";
import bear, { type BearMdData } from "../../config/bear";
import { useStore } from "../../stores";
import DraggableWindow from "./DraggableWindow";
import { FaPaw, FaGithub } from 'react-icons/fa';
import { 
  IoShieldCheckmarkOutline, 
  IoGlobeOutline, 
  IoGitBranchOutline, 
  IoDesktopOutline, 
  IoCardOutline, 
  IoLinkOutline,
  IoOptionsOutline,
  IoCloudOfflineOutline,
  IoCalendarOutline,
  IoClose
} from 'react-icons/io5';

// Helper to render icons dynamically
const renderBearIcon = (iconName: string, className: string = '') => {
  switch (iconName) {
    case 'profile':
      return <FaPaw className={className} />;
    case 'project':
      return <IoGitBranchOutline className={className} />;
    case 'about-me':
      return <IoShieldCheckmarkOutline className={className} />;
    case 'github':
      return <FaGithub className={className} />;
    case 'browser':
      return <IoGlobeOutline className={className} />;
    case 'calendar':
      return <IoCalendarOutline className={className} />;
    case 'desktop':
      return <IoDesktopOutline className={className} />;
    case 'credit-card':
      return <IoCardOutline className={className} />;
    case 'cloud-slash':
      return <IoCloudOfflineOutline className={className} />;
    case 'sliders':
      return <IoOptionsOutline className={className} />;
    case 'link':
      return <IoLinkOutline className={className} />;
    default:
      return null;
  }
};

interface ContentProps {
  contentID: string;
  contentURL: string;
}

interface MiddlebarProps {
  items: BearMdData[];
  cur: number;
  setContent: (id: string, url: string, index: number) => void;
}

interface SidebarProps {
  cur: number;
  setMidBar: (items: BearMdData[], index: number) => void;
}

interface BearState extends ContentProps {
  curSidebar: number;
  curMidbar: number;
  midbarList: BearMdData[];
}

const Highlighter = (dark: boolean) => ({
  code({ className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || '');
    return match ? (
      <SyntaxHighlighter
        style={dark ? dracula : prism}
        language={match[1]}
        PreTag="div"
        {...props}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }
});

const Sidebar = ({ cur, setMidBar }: SidebarProps) => {
  return (
    <div className="text-gray-800 dark:text-gray-200">
      <div className="h-12 pr-4 flex items-center space-x-3 justify-end text-gray-500/80 dark:text-gray-400/80">
        {renderBearIcon('cloud-slash', 'text-lg cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors')}
        {renderBearIcon('sliders', 'text-lg cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors')}
      </div>
      <ul className="space-y-1.5 px-2">
        {bear.map((item, index) => (
          <li
            key={`bear-sidebar-${item.id}`}
            className={`pl-3 h-9 flex items-center rounded-lg cursor-default transition-all duration-200 ${
              cur === index 
                ? "bg-red-500/85 text-white font-medium shadow-sm shadow-red-500/10" 
                : "text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
            onClick={() => setMidBar(item.md, index)}
          >
            {renderBearIcon(item.icon, `text-lg ${cur === index ? 'text-white' : 'text-red-500 dark:text-red-400'}`)}
            <span className="ml-2.5 text-sm">{item.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Middlebar = ({ items, cur, setContent }: MiddlebarProps) => {
  return (
    <ul className="divide-y divide-black/5 dark:divide-white/5">
      {items.map((item: BearMdData, index: number) => (
        <li
          key={`bear-midbar-${item.id}`}
          className={`h-24 flex flex-col cursor-default border-l-2 p-3 transition-all duration-200 ${
            cur === index
              ? "border-red-500 bg-white/40 dark:bg-white/10 shadow-sm"
              : "border-transparent bg-transparent hover:bg-white/20 dark:hover:bg-white/5"
          }`}
          onClick={() => setContent(item.id, item.file, index)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 min-w-0">
              <span className="text-red-500 dark:text-red-400 flex-shrink-0">
                {renderBearIcon(item.icon, 'text-base')}
              </span>
              <span className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                {item.title}
              </span>
            </div>
            {item.link && (
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors flex-shrink-0 ml-1"
                onClick={(e) => e.stopPropagation()}
              >
                {renderBearIcon('link', 'text-sm')}
              </a>
            )}
          </div>
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
            {item.excerpt}
          </div>
        </li>
      ))}
    </ul>
  );
};

const fixImageURL = (text: string, contentURL: string): string => {
  text = text.replace(/&nbsp;/g, "");
  return text;
};

const Content = ({ contentID, contentURL }: ContentProps) => {
  const [storeMd, setStoreMd] = useState<{ [key: string]: string }>({});
  const dark = useStore((state) => state.dark);

  const fetchMarkdown = useCallback(
    (id: string, url: string) => {
      if (!storeMd[id]) {
        fetch(url)
          .then((response) => response.text())
          .then((text) => {
            storeMd[id] = fixImageURL(text, url);
            setStoreMd({ ...storeMd });
          })
          .catch((error) => { /* console.error(error) */ });
      }
    },
    [storeMd]
  );

  useEffect(() => {
    fetchMarkdown(contentID, contentURL);
  }, [contentID, contentURL, fetchMarkdown]);

  return (
    <div className="markdown max-w-2xl mx-auto pl-10 pr-6 py-6 text-gray-800 dark:text-gray-200">
      <ReactMarkdown
        components={Highlighter(dark)}
      >
        {storeMd[contentID]}
      </ReactMarkdown>
    </div>
  );
};

interface BearAppProps {
  isOpen: boolean;
  isMobile?: boolean;
  onClose: () => void;
}

export default function BearApp({ isOpen, isMobile, onClose }: BearAppProps) {
  const [state, setState] = useState<BearState>({
    curSidebar: 0,
    curMidbar: 0,
    midbarList: bear[0].md,
    contentID: bear[0].md[0].id,
    contentURL: bear[0].md[0].file
  });

  const [showMobileApp, setShowMobileApp] = useState(false);
  const [mobileViewLevel, setMobileViewLevel] = useState<'sidebar' | 'middlebar' | 'content'>('content');
  const isDraggingRef = useRef(false);

  // Auto-close mobile notification banner after 6 seconds if app is not fully opened
  useEffect(() => {
    if (isMobile && isOpen && !showMobileApp) {
      const timer = setTimeout(() => {
        onClose();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [isMobile, isOpen, showMobileApp, onClose]);

  // Listen for explicit force-open-bear event from AppLayout
  useEffect(() => {
    const handleForceOpen = () => {
      if (isMobile) {
        setShowMobileApp(true);
        setMobileViewLevel('content');
      }
    };
    window.addEventListener('force-open-bear', handleForceOpen);
    return () => window.removeEventListener('force-open-bear', handleForceOpen);
  }, [isMobile]);

  // Reset mobile states when completely closed
  useEffect(() => {
    if (!isOpen) {
      setShowMobileApp(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSetMidBar = (items: BearMdData[], index: number) => {
    setState({
      curSidebar: index,
      curMidbar: 0,
      midbarList: items,
      contentID: items[0].id,
      contentURL: items[0].file
    });
    if (isMobile) {
      setMobileViewLevel('middlebar');
    }
  };

  const handleSetContent = (id: string, url: string, index: number) => {
    setState({
      ...state,
      curMidbar: index,
      contentID: id,
      contentURL: url
    });
    if (isMobile) {
      setMobileViewLevel('content');
    }
  };

  if (isMobile) {
    const activeNote = state.midbarList.find(n => n.id === state.contentID) || state.midbarList[0];
    
    if (showMobileApp) {
      return (
        <AnimatePresence>
          <motion.div
            initial={{ y: window.innerHeight, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: window.innerHeight, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-[99999] bg-white/60 dark:bg-[#1c1c1e]/60 backdrop-blur-3xl flex flex-col font-sans"
          >
            {/* Header */}
            <div className="h-14 flex items-center justify-between px-4 border-b border-black/10 dark:border-white/10 flex-shrink-0 bg-white/40 dark:bg-black/40 backdrop-blur-md">
              {mobileViewLevel === 'content' ? (
                <button 
                  onClick={() => setMobileViewLevel('middlebar')}
                  className="text-red-500 font-medium text-[17px] tracking-tight flex items-center gap-1 active:opacity-60"
                >
                  <span className="text-xl leading-none">‹</span> Notes
                </button>
              ) : mobileViewLevel === 'middlebar' ? (
                <button 
                  onClick={() => setMobileViewLevel('sidebar')}
                  className="text-red-500 font-medium text-[17px] tracking-tight flex items-center gap-1 active:opacity-60"
                >
                  <span className="text-xl leading-none">‹</span> Folders
                </button>
              ) : (
                <button 
                  onClick={() => onClose()}
                  className="text-red-500 font-medium text-[17px] tracking-tight active:opacity-60"
                >
                  Close
                </button>
              )}
              <span className="font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                {mobileViewLevel === 'content' ? 'Note' : mobileViewLevel === 'middlebar' ? 'Notes' : 'Folders'}
              </span>
              <div className="w-16" /> {/* Spacer to balance flex-between */}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {mobileViewLevel === 'content' ? (
                  <motion.div
                    key="content-view"
                    initial={{ x: window.innerWidth, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: window.innerWidth, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="absolute inset-0 overflow-auto bg-transparent"
                  >
                    <div className="pt-2">
                       <Content contentID={state.contentID} contentURL={state.contentURL} />
                    </div>
                  </motion.div>
                ) : mobileViewLevel === 'middlebar' ? (
                  <motion.div
                    key="list-view"
                    initial={{ x: -window.innerWidth, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -window.innerWidth, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="absolute inset-0 overflow-auto bg-transparent"
                  >
                    <Middlebar
                      items={state.midbarList}
                      cur={state.curMidbar}
                      setContent={handleSetContent}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="sidebar-view"
                    initial={{ x: -window.innerWidth, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -window.innerWidth, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="absolute inset-0 overflow-auto bg-transparent pt-4"
                  >
                    <Sidebar cur={state.curSidebar} setMidBar={handleSetMidBar} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      );
    }

    return (
      <div className="fixed inset-x-0 top-0 z-[99999] pointer-events-none flex justify-center pt-4 px-4">
        <AnimatePresence>
          {isOpen && (
            <LiquidGlassCard
              draggable={false}
              blurIntensity="xl"
              borderRadius="28px"
              initial={{ y: -100, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -100, opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              drag="x"
              dragConstraints={{ left: -100, right: 100 }}
              dragElastic={0.6}
              onDragStart={() => {
                isDraggingRef.current = true;
              }}
              onDragEnd={(e: any, info: any) => {
                if (Math.abs(info.offset.x) > 100 || Math.abs(info.velocity.x) > 400) {
                  onClose();
                }
                setTimeout(() => {
                  isDraggingRef.current = false;
                }, 100);
              }}
              className="pointer-events-auto w-full max-w-[380px] p-4 cursor-pointer flex gap-3 items-start relative"
              onClick={() => {
                if (isDraggingRef.current) return;
                setShowMobileApp(true);
                setMobileViewLevel('content');
              }}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute top-0 right-0 p-1.5 rounded-full text-black/40 hover:text-black dark:text-white/40 dark:hover:text-white transition-colors z-[100]"
                aria-label="Close notification"
              >
                <IoClose className="w-4 h-4" />
              </button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-800 to-red-500 shadow-md flex items-center justify-center flex-shrink-0">
                <FaPaw className="text-white text-xl" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-[14px] font-semibold text-black dark:text-white tracking-tight">Bear Notes</span>
                  <span className="text-[12px] text-gray-500 dark:text-gray-400 mr-6">now</span>
                </div>
                <div className="text-[13px] font-medium text-black/90 dark:text-white/90 truncate leading-snug">
                  {activeNote.title}
                </div>
                <div className="text-[13px] text-gray-600 dark:text-gray-300 line-clamp-2 leading-snug mt-0.5">
                  {activeNote.excerpt}
                </div>
              </div>
            </LiquidGlassCard>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <DraggableWindow
      title="Bear Notes"
      onClose={onClose}
      initialPosition={{
        x: Math.floor(window.innerWidth * 0.10),
        y: Math.floor(window.innerHeight * 0.12)
      }}
      initialSize={{ width: 880, height: 550 }}
      className="w-[93vw] md:max-w-4xl max-h-[85vh] flex flex-col"
    >
      <div className="bear flex h-full select-none text-gray-900 dark:text-gray-100 bg-transparent font-sans">
        {/* Sidebar */}
        <div className="w-44 overflow-auto border-r border-black/5 dark:border-white/10 flex-shrink-0 bg-black/5 dark:bg-black/35 backdrop-blur-3xl">
          <Sidebar cur={state.curSidebar} setMidBar={handleSetMidBar} />
        </div>
        {/* Middlebar */}
        <div className="w-60 overflow-auto border-r border-black/5 dark:border-white/10 bg-white/10 dark:bg-black/15 flex-shrink-0 backdrop-blur-2xl">
          <Middlebar
            items={state.midbarList}
            cur={state.curMidbar}
            setContent={handleSetContent}
          />
        </div>
        {/* Content Panel */}
        <div className="flex-1 overflow-auto bg-white/20 dark:bg-black/5 backdrop-blur-xl">
          <Content contentID={state.contentID} contentURL={state.contentURL} />
        </div>
      </div>
    </DraggableWindow>
  );
}
