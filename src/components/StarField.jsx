import { useMemo } from "react";
import { cn } from "@/lib/utils";

const STAR_COUNT = 70;

/**
 * Lightweight static background: a fixed gradient glow painted once plus
 * tiny stars (half of them twinkle via opacity-only animation). No blur,
 * no blend modes, no per-scroll work.
 */
export const StarField = () => {
  const stars = useMemo(
    () =>
      Array.from({ length: STAR_COUNT }, (_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 4,
        duration: Math.random() * 3 + 2.5,
        twinkle: i % 2 === 0,
      })),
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
            "absolute rounded-full bg-foreground/40",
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
    </div>
  );
};
