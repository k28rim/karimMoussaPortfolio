import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// How close to the bottom (px) still counts as "nothing more to read".
const END_SLACK = 12;

/**
 * A scrolling region that shows when there is more below: the last lines
 * fade out under a "More" button, which scrolls down a page when pressed.
 * Both disappear once the end is reached or if everything already fits.
 */
export const ScrollArea = ({ className, children }) => {
  const scrollerRef = useRef(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const check = () => {
      const remaining =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      setHasMore(remaining > END_SLACK);
    };

    check();
    scroller.addEventListener("scroll", check, { passive: true });
    // Images loading or the window resizing change how much there is to read.
    const observer = new ResizeObserver(check);
    observer.observe(scroller);
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild);
    return () => {
      scroller.removeEventListener("scroll", check);
      observer.disconnect();
    };
  }, []);

  const scrollDown = () => {
    const scroller = scrollerRef.current;
    // Aim for an exact position, never past the last line, so the scroll
    // cannot overshoot and bounce into empty space.
    const end = scroller.scrollHeight - scroller.clientHeight;
    const next = scroller.scrollTop + scroller.clientHeight * 0.8;
    scroller.scrollTo({
      // Close enough to the end: go all the way rather than leave a sliver.
      top: end - next < scroller.clientHeight * 0.25 ? end : next,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative flex min-h-0 flex-col">
      <div ref={scrollerRef} className={cn("overscroll-none", className)}>
        <div>{children}</div>
      </div>

      {hasMore && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-20 items-end justify-center bg-gradient-to-t from-card via-card/80 to-transparent pb-2">
          <button
            type="button"
            onClick={scrollDown}
            className="pointer-events-auto flex items-center gap-1.5 border-2 border-accent bg-card px-3 py-1.5 font-pixel text-[8px] uppercase text-accent"
          >
            More
            <ChevronDown size={12} className="sprite-bob" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
