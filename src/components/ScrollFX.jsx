import { useEffect } from "react";

/**
 * Publishes scroll position as CSS variables on <html> so the whole site
 * can run scroll-linked animations in pure CSS (compositor-friendly:
 * transforms, opacity, filter only). One passive listener + rAF throttle.
 *
 *   --scroll-progress : 0..1 across the full page
 *   --hero-progress   : 0..1 across the first viewport height
 */
export const ScrollFX = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    let ticking = false;

    const update = () => {
      ticking = false;
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      const hero = Math.min(window.scrollY / window.innerHeight, 1);
      root.style.setProperty("--scroll-progress", progress.toFixed(4));
      root.style.setProperty("--hero-progress", hero.toFixed(4));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
};
