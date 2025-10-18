import { useState, useEffect, useRef } from 'react';

export function useScrollDirection(threshold: number = 10) {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | 'none'>('none');
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY || document.documentElement.scrollTop;
      
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const difference = currentScrollY - lastScrollY.current;
          
          // Only update if scroll difference is above threshold
          if (Math.abs(difference) > threshold) {
            if (difference > 0 && currentScrollY > 100) {
              // Scrolling down
              setScrollDirection('down');
              setIsVisible(false);
            } else if (difference < 0) {
              // Scrolling up
              setScrollDirection('up');
              setIsVisible(true);
            }
          }
          
          // Always show header at top
          if (currentScrollY < 100) {
            setIsVisible(true);
          }
          
          lastScrollY.current = currentScrollY;
          ticking.current = false;
        });
        
        ticking.current = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [threshold]);

  return { scrollDirection, isVisible };
}
