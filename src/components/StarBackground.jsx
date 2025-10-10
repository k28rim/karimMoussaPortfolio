import React from "react";

export const StarBackground = () => {
  return (
    <div className="aurora-wrap">
      {/* Layer 1: purple → blue */}
      <span
        className="aurora-layer"
        style={{
          background:
            "conic-gradient(from 180deg at 50% 50%, rgba(124,58,237,0.55), rgba(56,189,248,0.55), rgba(124,58,237,0.55))",
          "--xStart": "-10%",
          "--yStart": "10%",
          "--xEnd": "90%",
          "--yEnd": "22%",
          "--scale": 1.1,
          "--rotate": "12deg",
          "--dur": "28s",
          "--delay": "2s",
        }}
      />

      {/* Layer 2: mint → cyan */}
      <span
        className="aurora-layer"
        style={{
          background:
            "conic-gradient(from 120deg at 50% 50%, rgba(16,185,129,0.45), rgba(34,211,238,0.45), rgba(16,185,129,0.45))",
          "--xStart": "100%",
          "--yStart": "20%",
          "--xEnd": "-0%",
          "--yEnd": "50%",
          "--scale": 1.2,
          "--rotate": "-8deg",
          "--dur": "36s",
          "--delay": "2s",
        }}
      />

      {/* Layer 3: pink → violet */}
      <span
        className="aurora-layer"
        style={{
          background:
            "conic-gradient(from 60deg at 50% 50%, rgba(236,72,153,0.45), rgba(168,85,247,0.45), rgba(236,72,153,0.45))",
          "--xStart": "-20%",
          "--yStart": "70%",
          "--xEnd": "95%",
          "--yEnd": "50%",
          "--scale": 1.05,
          "--rotate": "18deg",
          "--dur": "40s",
          "--delay": "1s",
        }}
      />

      {/* Soft vignette */}
      <div className="aurora-vignette" />
    </div>
  );
};
