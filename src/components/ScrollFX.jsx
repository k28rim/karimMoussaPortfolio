import { useEffect } from "react";

const HERO_ID = "hero";
// Same breakpoint as the .hero-parallax rule in index.css.
const WIDE_SCREEN = "(min-width: 768px)";

/**
 * Publishes how far the first screen has been scrolled as a CSS variable on
 * the hero section, which fades and drifts its content in pure CSS:
 *
 *   --hero-progress : 0..1 across the first viewport height
 *
 * Only on wide screens. On a phone the hero is taller than the screen, so
 * fading it while scrolling would hide text that has not been read yet.
 * One passive listener, throttled to animation frames, and the variable is
 * only written when its value changes.
 */
export const ScrollFX = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hero = document.getElementById(HERO_ID);
    if (!hero) return;

    const wideScreen = window.matchMedia(WIDE_SCREEN);
    let ticking = false;
    let last = null;

    const update = () => {
      ticking = false;
      const progress = wideScreen.matches
        ? Math.min(window.scrollY / window.innerHeight, 1).toFixed(3)
        : "0";
      if (progress === last) return;
      last = progress;
      hero.style.setProperty("--hero-progress", progress);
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
      hero.style.removeProperty("--hero-progress");
    };
  }, []);

  return null;
};
