import { useState, useEffect, useRef, RefObject } from 'react';

export function useScrollDirection(scrollContainerRef: RefObject<HTMLElement>, threshold: number = 10) {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | 'none'>('none');
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;
    
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const currentScrollY = scrollContainer.scrollTop;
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

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, [scrollContainerRef, threshold]);

  return { scrollDirection, isVisible };
}
