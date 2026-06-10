import { useMemo } from "react";
import { cn } from "@/lib/utils";

const STAR_COUNT = 90;

/**
 * Lightweight static background: a fixed gradient glow painted once, tiny
 * stars (most twinkle via opacity-only animation, a few larger ones glow),
 * and the occasional shooting star. No blur, no blend modes, no per-scroll
 * work.
 */
export const StarField = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_, i) => {
        const feature = i % 18 === 0;
        return {
          id: i,
          top: Math.random() * 100,
          left: Math.random() * 100,
          size: feature ? Math.random() * 1.5 + 3 : Math.random() * 2 + 1.5,
          delay: Math.random() * 4,
          duration: Math.random() * 3 + 2.5,
          twinkle: i % 3 !== 0,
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
            "absolute rounded-full",
            star.feature ? "bg-foreground/90 feature-star" : "bg-foreground/70",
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
        style={{ top: "18%", left: "75%", "--shoot-dur": "13s", "--shoot-delay": "3s" }}
      />
      <span
        className="shooting-star"
        style={{ top: "55%", left: "88%", "--shoot-dur": "19s", "--shoot-delay": "10s" }}
      />
    </div>
  );
};
