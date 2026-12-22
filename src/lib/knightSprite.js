// A 12x16 pixel-art knight, one character per pixel. "." is empty; every
// other letter names a part, and each place that draws the knight (the
// classic hero card, the galaxy canvas) supplies its own colours for them.
//   p plume, c cape, a armour, A armour shadow, d visor, g eyes and crest
export const KNIGHT_ROWS = [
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

export const KNIGHT_WIDTH = KNIGHT_ROWS[0].length;
export const KNIGHT_HEIGHT = KNIGHT_ROWS.length;
