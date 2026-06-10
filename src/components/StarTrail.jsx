import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Where the trail visits each section: x = fraction of page width,
// yFrac = fraction of the section's height. Alternating sides make it weave.
const STOPS = [
  { id: "hero", x: 0.5, yFrac: 0.72 },
  { id: "about", x: 0.13, yFrac: 0.5 },
  { id: "experience", x: 0.87, yFrac: 0.5 },
  { id: "projects", x: 0.13, yFrac: 0.45 },
  { id: "contact", x: 0.5, yFrac: 0.42 },
];

// getPointAtLength is too slow to call per scroll frame (~0.5ms each), so the
// path is sampled once into a table; per-frame lookups are pure array math.
const SAMPLE_COUNT = 256;

const samplePath = (path, total) =>
  Array.from({ length: SAMPLE_COUNT + 1 }, (_, i) => {
    const len = (i / SAMPLE_COUNT) * total;
    const pt = path.getPointAtLength(len);
    return { len, x: pt.x, y: pt.y };
  });

// Binary search the sample table by y (monotonic), lerp between neighbors.
const pointAtY = (samples, targetY) => {
  let lo = 0;
  let hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].y < targetY) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const t = b.y === a.y ? 0 : Math.min(Math.max((targetY - a.y) / (b.y - a.y), 0), 1);
  return {
    len: a.len + (b.len - a.len) * t,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
};

/**
 * A star that journeys through the page as you scroll: it rides a winding
 * SVG path woven through the sections, drawing a glowing trail behind it
 * and lighting up a waypoint at each section it reaches.
 *
 * Per scroll frame (rAF-throttled): one binary search on the path, two
 * stroke-dashoffset writes, one transform write. No React re-renders
 * except when a waypoint lights up.
 */
export const StarTrail = () => {
  const drawRef = useRef(null);
  const glowRef = useRef(null);
  const starRef = useRef(null);
  const updateRef = useRef(null);
  const stateRef = useRef({ total: 0, anchorLens: [], pts: [], samples: null });
  const [geo, setGeo] = useState({ w: 0, h: 0, d: "", pts: [] });
  const [litCount, setLitCount] = useState(1);

  useEffect(() => {
    let ticking = false;
    let lastLit = -1;

    const update = () => {
      ticking = false;
      const { total, pts, anchorLens, samples } = stateRef.current;
      const path = drawRef.current;
      if (!path || !total || !samples || pts.length < 2) return;

      const targetY = Math.min(
        Math.max(window.scrollY + window.innerHeight * 0.45, pts[0].y),
        pts[pts.length - 1].y
      );
      const pt = pointAtY(samples, targetY);

      if (starRef.current) {
        starRef.current.style.transform = `translate(${pt.x - 9}px, ${pt.y - 9}px)`;
      }
      const offset = total - pt.len;
      path.style.strokeDashoffset = offset;
      if (glowRef.current) glowRef.current.style.strokeDashoffset = offset;

      let lit = 0;
      anchorLens.forEach((l) => {
        if (pt.len >= l - 2) lit++;
      });
      if (lit !== lastLit) {
        lastLit = lit;
        setLitCount(lit);
      }
    };
    updateRef.current = update;

    const build = () => {
      const w = document.documentElement.clientWidth;
      const h = document.documentElement.scrollHeight;
      const pts = STOPS.map((stop) => {
        const el = document.getElementById(stop.id);
        if (!el) return null;
        return { x: stop.x * w, y: el.offsetTop + el.offsetHeight * stop.yFrac };
      }).filter(Boolean);
      if (pts.length < 2) return;

      // Cubic chain with vertical tangents at every stop: smooth S-curves
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const midY = (pts[i - 1].y + pts[i].y) / 2;
        d += ` C ${pts[i - 1].x} ${midY}, ${pts[i].x} ${midY}, ${pts[i].x} ${pts[i].y}`;
      }
      stateRef.current.pts = pts;
      setGeo({ w, h, d, pts });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    build();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", build);
    window.addEventListener("load", build);
    const observer = new ResizeObserver(build);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", build);
      window.removeEventListener("load", build);
      observer.disconnect();
    };
  }, []);

  // Measure the freshly rendered path synchronously, then position everything
  useLayoutEffect(() => {
    const path = drawRef.current;
    if (!path || !geo.d) return;
    const total = path.getTotalLength();
    const samples = samplePath(path, total);
    stateRef.current.total = total;
    stateRef.current.samples = samples;
    stateRef.current.anchorLens = geo.pts.map((p) => pointAtY(samples, p.y).len);
    [drawRef.current, glowRef.current].forEach((el) => {
      if (el) {
        el.style.strokeDasharray = `${total}`;
        el.style.strokeDashoffset = `${total}`;
      }
    });
    updateRef.current?.();
  }, [geo]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden"
    >
      {geo.d && (
        <svg
          width={geo.w}
          height={geo.h}
          className="absolute top-0 left-0"
          fill="none"
        >
          <defs>
            <linearGradient id="trail-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="hsl(250 65% 65%)" />
              <stop offset="0.5" stopColor="#38bdf8" />
              <stop offset="1" stopColor="hsl(250 65% 65%)" />
            </linearGradient>
          </defs>

          {/* the road ahead: faint dashed route */}
          <path
            d={geo.d}
            stroke="hsl(var(--foreground) / 0.14)"
            strokeWidth="1.5"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />

          {/* wide soft glow behind the drawn trail */}
          <path
            ref={glowRef}
            d={geo.d}
            stroke="url(#trail-grad)"
            strokeWidth="9"
            opacity="0.18"
            strokeLinecap="round"
            style={{ strokeDasharray: "0 999999" }}
          />

          {/* the drawn trail */}
          <path
            ref={drawRef}
            d={geo.d}
            stroke="url(#trail-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ strokeDasharray: "0 999999" }}
          />

          {/* waypoints: light up as the star reaches each section */}
          {geo.pts.map((pt, i) => (
            <g key={i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="11"
                className="transition-opacity duration-700"
                fill="hsl(250 65% 65% / 0.18)"
                opacity={i < litCount ? 1 : 0}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                strokeWidth="1.5"
                className="transition-[fill,stroke] duration-700"
                fill={i < litCount ? "hsl(250 65% 65%)" : "hsl(var(--background))"}
                stroke={
                  i < litCount ? "hsl(250 65% 65%)" : "hsl(var(--border))"
                }
              />
            </g>
          ))}
        </svg>
      )}

      {/* the traveling star */}
      <div
        ref={starRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{ transform: "translate(-100px, -100px)" }}
      >
        <div className="journey-star-glow">
          <div className="journey-star" />
        </div>
      </div>
    </div>
  );
};
