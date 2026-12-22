import { KNIGHT_HEIGHT, KNIGHT_ROWS, KNIGHT_WIDTH } from "@/lib/knightSprite";

const FILLS = {
  p: "hsl(var(--primary))", // plume
  c: "hsl(var(--primary))", // cape
  a: "hsl(215 20% 72%)", // armour
  A: "hsl(215 18% 48%)", // armour shadow
  d: "hsl(222 47% 10%)", // visor
  g: "hsl(var(--accent))", // eyes and crest
};

export const PixelAvatar = ({ className }) => (
  <svg
    viewBox={`0 0 ${KNIGHT_WIDTH} ${KNIGHT_HEIGHT}`}
    shapeRendering="crispEdges"
    className={className}
    role="img"
    aria-label="Pixel-art knight"
  >
    {KNIGHT_ROWS.flatMap((row, y) =>
      [...row].map((pixel, x) =>
        pixel === "." ? null : (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="1"
            height="1"
            fill={FILLS[pixel]}
          />
        )
      )
    )}
  </svg>
);
