// A 12x16 pixel-art knight, drawn as one SVG square per character.
// "." is empty; every other letter maps to a colour in FILLS.
const SPRITE = [
  ".....pp.....",
  "....pppp....",
  "...aaaaaa...",
  "..aaaaaaaa..",
  "..adddddda..",
  "..adgddgda..",
  "..aaaaaaaa..",
  "...aAAAAa...",
  ".caaaaaaaac.",
  "ccaaAggAaacc",
  "ccaaAAAAaacc",
  "cAaaaaaaaaAc",
  "c..AAAAAA..c",
  "...aa..aa...",
  "...aa..aa...",
  "..AAA..AAA..",
];

const FILLS = {
  p: "hsl(var(--primary))", // plume
  c: "hsl(var(--primary))", // cape
  a: "hsl(215 20% 72%)", // armour
  A: "hsl(215 18% 48%)", // armour shadow
  d: "hsl(222 47% 10%)", // visor
  g: "hsl(var(--accent))", // eyes and crest
};

const WIDTH = SPRITE[0].length;
const HEIGHT = SPRITE.length;

export const PixelAvatar = ({ className }) => (
  <svg
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    shapeRendering="crispEdges"
    className={className}
    role="img"
    aria-label="Pixel-art knight"
  >
    {SPRITE.flatMap((row, y) =>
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
