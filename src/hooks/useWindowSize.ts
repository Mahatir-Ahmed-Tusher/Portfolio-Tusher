import { useState, useEffect } from 'react';

interface WindowSize {
  winWidth: number;
  winHeight: number;
  isMobile: boolean;
}

export function useWindowSize(): WindowSize {
  const [size, setSize] = useState<WindowSize>({
    winWidth: 1024,
    winHeight: 768,
    isMobile: false,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        winWidth: window.innerWidth,
        winHeight: window.innerHeight,
        isMobile: window.innerWidth < 768,
      });
    };
    
    // Set actual size on client side after mount
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}
