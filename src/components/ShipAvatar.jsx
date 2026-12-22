// The ship from the galaxy view, nose up with its engine lit. The shape
// matches the one drawn on the canvas in src/game/render.js.
export const ShipAvatar = ({ className }) => (
  <svg
    viewBox="-16 -22 32 52"
    className={className}
    role="img"
    aria-label="Spaceship"
  >
    <g className="ship-flame">
      <polygon points="-5,6 0,28 5,6" fill="hsl(var(--accent))" />
      <polygon points="-2.5,6 0,17 2.5,6" fill="#fff1b8" />
    </g>
    <polygon
      points="0,-18 11,12 0,6 -11,12"
      fill="#eef1ff"
      stroke="hsl(var(--primary))"
      strokeWidth="0.75"
      strokeLinejoin="round"
    />
    <polygon points="0,-9 4,2 -4,2" fill="hsl(var(--primary))" />
  </svg>
);
