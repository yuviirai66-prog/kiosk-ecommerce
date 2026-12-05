import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Top progress bar that fills while scrolling + scroll-to-top on route change
export default function ScrollEffects() {
  const bar = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
      if (bar.current) bar.current.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return <div className="progress" ref={bar} aria-hidden="true" />;
}
