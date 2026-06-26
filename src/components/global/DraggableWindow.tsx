import { useState, useRef, useEffect } from 'react';

// Global z-index counter
let globalZIndex = 10;

// Minimum window dimensions
const MIN_WIDTH = 400;
const MIN_HEIGHT = 300;

interface DraggableWindowProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  initialPosition?: { x: number; y: number };
  initialSize?: { width: number; height: number };
  className?: string;
  defaultZIndex?: number;
}

export default function DraggableWindow({
  title,
  onClose,
  children,
  initialPosition = { x: 0, y: 0 },
  initialSize = { width: 400, height: 300 },
  className = '',
  defaultZIndex,
}: DraggableWindowProps) {
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<'bottom' | 'right' | 'bottom-right' | 'left' | 'bottom-left' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [zIndex, setZIndex] = useState(defaultZIndex ?? globalZIndex);
  const [isMobile, setIsMobile] = useState(false);
  const windowRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Focus the window when it mounts for better keyboard accessibility
  useEffect(() => {
    windowRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  const bringToFront = () => {
    globalZIndex += 1;
    setZIndex(globalZIndex);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isMobile) return;
    
    if (e.target instanceof HTMLElement) {
      bringToFront();

      if (e.target.closest('.window-header')) {
        setIsDragging(true);
        const rect = windowRef.current?.getBoundingClientRect();
        if (rect) {
          setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }
        e.preventDefault();
      } else if (e.target.closest('.resize-handle')) {
        setIsResizing(true);
        setResizeDirection(e.target.getAttribute('data-direction') as 'bottom' | 'right' | 'bottom-right' | 'left' | 'bottom-left');
        e.preventDefault();
      }
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isMobile) return;
    
    if (requestRef.current) return;
    
    requestRef.current = requestAnimationFrame(() => {
      requestRef.current = null;
      
      if (isDragging) {
        const newX = e.clientX - dragOffset.x;
        const newY = e.clientY - dragOffset.y;
        
        const windowWidth = windowRef.current?.offsetWidth || 0;
        const windowHeight = windowRef.current?.offsetHeight || 0;
        
        const maxX = window.innerWidth - (windowWidth / 2);
        const maxY = window.innerHeight - (windowHeight / 2);
        const minX = -windowWidth / 2;
        const minY = 24;
        
        setPosition({
          x: Math.max(minX, Math.min(newX, maxX)),
          y: Math.max(minY, Math.min(newY, maxY)),
        });
      } else if (isResizing) {
        const rect = windowRef.current?.getBoundingClientRect();
        if (rect) {
          const newSize = { ...size };
          const newPosition = { ...position };
          
          if (resizeDirection?.includes('right')) {
            newSize.width = Math.max(MIN_WIDTH, e.clientX - rect.left);
          }
          
          if (resizeDirection?.includes('left')) {
            const newWidth = Math.max(MIN_WIDTH, rect.right - e.clientX);
            newSize.width = newWidth;
            newPosition.x = rect.right - newWidth;
          }
          
          if (resizeDirection?.includes('bottom')) {
            newSize.height = Math.max(MIN_HEIGHT, e.clientY - rect.top);
          }
          
          if (resizeDirection?.includes('bottom-left')) {
            const newWidth = Math.max(MIN_WIDTH, rect.right - e.clientX);
            newSize.width = newWidth;
            newPosition.x = rect.right - newWidth;
            newSize.height = Math.max(MIN_HEIGHT, e.clientY - rect.top);
          }
          
          setSize(newSize);
          setPosition(newPosition);
        }
      }
    });
  };

  const handleMouseUp = () => {
    if (isMobile) return;
    setIsDragging(false);
    setIsResizing(false);
    setResizeDirection(null);
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }
  };

  useEffect(() => {
    bringToFront();
    if (isMobile) return;
    
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging, isResizing, resizeDirection, dragOffset, isMobile]);

  const [showTrafficIcons, setShowTrafficIcons] = useState(false);

  return (
    <div
      ref={windowRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="window-title"
      tabIndex={0}
      className={`${
        isMobile
          ? 'fixed inset-0 z-[1000] bg-zinc-950/95 backdrop-blur-3xl w-full h-full max-w-none max-h-none rounded-none'
          : 'absolute rounded-xl lg-window bg-neutral-900/60 dark:bg-zinc-900/55 backdrop-blur-3xl saturate-200 border border-white/10'
      } overflow-hidden p-0 transition-all duration-300 ${
        isDragging ? 'cursor-grabbing' : 'cursor-default'
      } ${isMobile ? 'flex flex-col' : className}`}
      style={{
        ...(isMobile
          ? {}
          : {
              left: position.x,
              top: position.y,
              width: size.width,
              height: size.height,
            }),
        zIndex,
        transition: isDragging || isResizing ? 'none' : 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        animation: !isMobile ? 'windowOpen 0.35s var(--spring-gentle) forwards' : 'windowOpen 0.42s var(--spring-gentle) forwards',
      }}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
    >
      {/* Title Bar */}
      {isMobile ? (
        <div className="window-header bg-transparent h-12 flex items-center justify-between px-4 border-b border-white/5 sticky top-0 left-0 right-0 z-10">
          <div className="w-8" /> {/* spacer to balance the close button */}
          <span id="window-title" className="text-sm text-white font-semibold flex-1 text-center">
            {title}
          </span>
          <button
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="text-gray-400 hover:text-white text-lg p-1 transition-colors flex items-center justify-center w-8 h-8 rounded-full active:bg-white/10"
          >
            ✕
          </button>
        </div>
      ) : (
        <div
          onMouseEnter={() => setShowTrafficIcons(true)}
          onMouseLeave={() => setShowTrafficIcons(false)}
          className="window-header bg-white/5 dark:bg-black/20 h-6.5 flex items-center space-x-2 px-3 border-b border-white/5 sticky top-0 left-0 right-0 z-10"
        >
          {/* Traffic Lights */}
          <button
            onClick={onClose}
            aria-label={`Close ${title}`}
            title="Close"
            className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] flex items-center justify-center text-[7px] font-extrabold text-black/60 hover:text-black/80 transition-colors focus:outline-none cursor-pointer"
          >
            {showTrafficIcons && '×'}
          </button>
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] flex items-center justify-center text-[7px] font-extrabold text-black/60 focus:outline-none cursor-default">
            {showTrafficIcons && '–'}
          </div>
          <div className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAA29] flex items-center justify-center text-[6px] font-extrabold text-black/60 focus:outline-none cursor-default">
            {showTrafficIcons && '+'}
          </div>
          <span id="window-title" className="text-xs text-white/50 flex-grow text-center font-medium pr-10 pointer-events-none">
            {title}
          </span>
        </div>
      )}

      {/* Content Container */}
      <div className={`relative ${isMobile ? 'h-[calc(100%-3rem)] pb-10' : 'h-[calc(100%-1.625rem)]'}`}>
        {children}

        {isMobile && (
          /* Home Indicator Bar on Mobile */
          <div
            className="absolute bottom-1 left-0 right-0 h-6 flex items-end justify-center pb-2 cursor-pointer z-50"
            onClick={onClose}
          >
            <div className="w-1/3 h-1 bg-white/40 rounded-full hover:bg-white/70 active:bg-white transition-colors" />
          </div>
        )}

        {!isMobile && (
          <>
            <div
              className="resize-handle absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize"
              data-direction="bottom"
            />
            <div
              className="resize-handle absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize"
              data-direction="right"
            />
            <div
              className="resize-handle absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize"
              data-direction="left"
            />
            <div
              className="resize-handle absolute bottom-0 right-0 w-3 h-3 cursor-nwse-resize"
              data-direction="bottom-right"
            />
            <div
              className="resize-handle absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize"
              data-direction="bottom-left"
            />
          </>
        )}
      </div>
    </div>
  );
} 