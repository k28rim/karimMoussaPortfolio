import { useMemo } from "react";
import { cn } from "@/lib/utils";

const STAR_COUNT = 90;
const SMALL_SCREEN_STAR_COUNT = 40; // fewer animated stars on phones
const SMALL_SCREEN = "(max-width: 767px)";

/**
 * Lightweight static background: a fixed gradient glow painted once, a mix
 * of glowing dot stars and four-point sparkle stars (most twinkle via
 * opacity-only animation), and occasional shooting stars. Star color comes
 * from the --star token: golden in light mode, near-white in dark mode.
 * No blur, no blend modes, no per-scroll work.
 */
const starCount = () =>
  window.matchMedia(SMALL_SCREEN).matches
    ? SMALL_SCREEN_STAR_COUNT
    : STAR_COUNT;

export const StarField = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: starCount() }, (_, i) => {
        const feature = i % 18 === 0;
        const sparkle = feature || i % 3 === 0;
        return {
          id: i,
          top: Math.random() * 100,
          left: Math.random() * 100,
          size: feature
            ? Math.random() * 4 + 10
            : sparkle
              ? Math.random() * 3 + 5
              : Math.random() * 1.5 + 2,
          delay: Math.random() * 4,
          duration: Math.random() * 3 + 2.5,
          twinkle: i % 4 !== 0,
          sparkle,
          feature,
        };
      }),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-page-glow"
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className={cn(
            "absolute",
            star.sparkle ? "star-sparkle" : "star-dot rounded-full",
            star.feature && "feature-star",
            star.twinkle && "animate-twinkle"
          )}
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}

      <span
        className="shooting-star"
        style={{ top: "15%", left: "70%", "--shoot-dur": "9s", "--shoot-delay": "1s" }}
      />
      <span
        className="shooting-star"
        style={{ top: "45%", left: "90%", "--shoot-dur": "14s", "--shoot-delay": "5s" }}
      />
      <span
        className="shooting-star"
        style={{ top: "70%", left: "55%", "--shoot-dur": "20s", "--shoot-delay": "11s" }}
      />
    </div>
  );
};
