// Procedural artwork for the galaxy: nebula clouds, star fields, spiral
// galaxies and planet surfaces. Everything is generated once into off-screen
// canvases from noise, so there are no image files to download.

const TAU = Math.PI * 2;

const makeCanvas = (width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

const clamp01 = (value) => Math.min(Math.max(value, 0), 1);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const mixColor = (a, b, t) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

// Small seeded random generator, so the sky looks the same on every visit.
const createRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hslToRgb = (hue, saturation, lightness) => {
  const s = clamp01(saturation / 100);
  const l = clamp01(lightness / 100);
  const k = (n) => (n + hue / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const channel = (n) =>
    255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
  return [channel(0), channel(8), channel(4)];
};

/* ------------------------------ noise ------------------------------ */

const hash = (x, y, z, seed) => {
  let h =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(z, 1440662683) ^
    Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// With a period, the x/y lattice wraps so the result tiles seamlessly.
const wrapCell = (cell, period) =>
  period ? ((cell % period) + period) % period : cell;

const fade = (t) => t * t * (3 - 2 * t);

const valueNoise = (x, y, z, seed, period) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const tx = fade(x - xi);
  const ty = fade(y - yi);
  const tz = fade(z - zi);
  const x0 = wrapCell(xi, period);
  const x1 = wrapCell(xi + 1, period);
  const y0 = wrapCell(yi, period);
  const y1 = wrapCell(yi + 1, period);
  const z1 = zi + 1;

  const near = lerp(
    lerp(hash(x0, y0, zi, seed), hash(x1, y0, zi, seed), tx),
    lerp(hash(x0, y1, zi, seed), hash(x1, y1, zi, seed), tx),
    ty
  );
  const far = lerp(
    lerp(hash(x0, y0, z1, seed), hash(x1, y0, z1, seed), tx),
    lerp(hash(x0, y1, z1, seed), hash(x1, y1, z1, seed), tx),
    ty
  );
  return lerp(near, far, tz);
};

// Layered noise: each octave adds finer detail at half the strength.
const fbm = (x, y, z, seed, octaves, period = 0) => {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  let total = 0;
  for (let octave = 0; octave < octaves; octave++) {
    sum +=
      amplitude *
      valueNoise(
        x * frequency,
        y * frequency,
        z * frequency,
        seed + octave * 17,
        period * frequency
      );
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / total;
};

// Ridged noise: bright along thin winding lines, which reads as filaments.
const ridged = (x, y, z, seed, octaves, period = 0) => {
  let amplitude = 0.5;
  let frequency = 1;
  let sum = 0;
  let total = 0;
  for (let octave = 0; octave < octaves; octave++) {
    const noise = valueNoise(
      x * frequency,
      y * frequency,
      z * frequency,
      seed + octave * 17,
      period * frequency
    );
    const ridge = 1 - Math.abs(noise * 2 - 1);
    sum += amplitude * ridge * ridge;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / total;
};

/* ----------------------------- nebulae ----------------------------- */

const NEBULA_CELLS = 4;

/**
 * A seamlessly tiling cloud of glowing gas. `palette` has three colours:
 * two that the cloud drifts between and a `hot` one for its densest knots.
 */
export const createNebulaTile = (size, seed, palette) => {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const pixels = image.data;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px / size) * NEBULA_CELLS;
      const v = (py / size) * NEBULA_CELLS;

      // Bend the coordinates with more noise so the gas looks wispy
      // instead of blobby.
      const warpX = fbm(u + 5.2, v + 1.3, 0.5, seed + 101, 2, NEBULA_CELLS);
      const warpY = fbm(u + 9.7, v + 2.8, 0.5, seed + 202, 2, NEBULA_CELLS);
      const wu = u + warpX * 2.4;
      const wv = v + warpY * 2.4;
      const density = fbm(wu, wv, 0, seed, 6, NEBULA_CELLS);
      const filaments = ridged(wu, wv, 3.5, seed + 505, 4, NEBULA_CELLS);
      const tint = fbm(u * 0.5, v * 0.5, 1.5, seed + 303, 2, NEBULA_CELLS / 2);
      const dust = fbm(u * 2, v * 2, 2.5, seed + 404, 3, NEBULA_CELLS * 2);

      let color = mixColor(palette.a, palette.b, smoothstep(0.38, 0.62, tint));
      color = mixColor(color, palette.hot, smoothstep(0.62, 0.84, density));

      // Mostly empty space: only the denser regions glow, brightest along
      // the filaments, with dark dust lanes cutting through.
      const glow = Math.pow(smoothstep(0.47, 0.8, density), 1.4);
      const lanes = 0.3 + 0.7 * smoothstep(0.38, 0.58, dust);
      const brightness = 0.55 + filaments * 1.1;

      const i = (py * size + px) * 4;
      pixels[i] = Math.min(255, color[0] * brightness);
      pixels[i + 1] = Math.min(255, color[1] * brightness);
      pixels[i + 2] = Math.min(255, color[2] * brightness);
      pixels[i + 3] =
        255 * glow * lanes * (0.55 + filaments * 0.6) * palette.opacity;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
};

/* ------------------------------ stars ------------------------------ */

// From cool blue-white to warm orange, like real star colours.
const STAR_COLORS = [
  [255, 255, 255],
  [222, 232, 255],
  [190, 208, 255],
  [255, 244, 224],
  [255, 221, 180],
  [255, 190, 150],
];

const drawSpikedStar = (ctx, x, y, color, radius) => {
  const [r, g, b] = color;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
  halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
  halo.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.4)`);
  halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();

  // Diffraction spikes, the cross shape bright stars get in telescope photos.
  const length = radius * 2.4;
  [
    [1, 0],
    [0, 1],
  ].forEach(([dx, dy]) => {
    const spike = ctx.createLinearGradient(
      x - dx * length,
      y - dy * length,
      x + dx * length,
      y + dy * length
    );
    spike.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
    spike.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.75)`);
    spike.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.strokeStyle = spike;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - dx * length, y - dy * length);
    ctx.lineTo(x + dx * length, y + dy * length);
    ctx.stroke();
  });
};

/**
 * A tile of stars. `faint` are single dim points, `soft` have a small glow,
 * and `bright` get a halo and diffraction spikes.
 */
export const createStarTile = (size, seed, { faint, soft, bright }) => {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const random = createRandom(seed);
  const pickColor = () => STAR_COLORS[Math.floor(random() * STAR_COLORS.length)];

  for (let i = 0; i < faint; i++) {
    const [r, g, b] = pickColor();
    const alpha = 0.15 + random() * random() * 0.75;
    const dot = random() < 0.85 ? 1 : 1.5;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
    ctx.fillRect(random() * size, random() * size, dot, dot);
  }

  for (let i = 0; i < soft; i++) {
    const [r, g, b] = pickColor();
    const x = random() * size;
    const y = random() * size;
    const radius = 1.5 + random() * 2.5;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
    glow.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.35)`);
    glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  // Kept away from the edges so their spikes are not cut at the tile seam.
  const margin = 60;
  for (let i = 0; i < bright; i++) {
    drawSpikedStar(
      ctx,
      margin + random() * (size - margin * 2),
      margin + random() * (size - margin * 2),
      pickColor(),
      7 + random() * 9
    );
  }

  return canvas;
};

/* ----------------------------- galaxies ---------------------------- */

/**
 * A face-on spiral galaxy built from thousands of additive points: a warm
 * core, cooler arms, and a sprinkle of pink star-forming knots.
 */
export const createGalaxySprite = (size, seed, options) => {
  const { arms, twist, coreColor, armColor, knotColor } = options;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const random = createRandom(seed);
  const center = size / 2;
  const reach = center * 0.94;
  // Roughly bell-shaped scatter around an arm's centre line.
  const scatter = () => (random() + random() + random() - 1.5) / 1.5;

  ctx.globalCompositeOperation = "lighter";

  const place = (distance, spread) => {
    const onArm = random() < 0.78;
    const base = Math.floor(random() * arms) * (TAU / arms);
    const angle = onArm
      ? base + twist * distance + scatter() * spread
      : random() * TAU;
    return {
      x: center + Math.cos(angle) * distance * reach,
      y: center + Math.sin(angle) * distance * reach,
    };
  };

  // Diffuse haze along the arms.
  for (let i = 0; i < 700; i++) {
    const distance = Math.pow(random(), 1.4);
    const { x, y } = place(distance, 0.45);
    const radius = size * (0.012 + random() * 0.03);
    const [r, g, b] = mixColor(coreColor, armColor, smoothstep(0.1, 0.55, distance));
    const haze = ctx.createRadialGradient(x, y, 0, x, y, radius);
    haze.addColorStop(0, `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.05)`);
    haze.addColorStop(1, `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0)`);
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  // Individual stars.
  for (let i = 0; i < 7000; i++) {
    const distance = Math.pow(random(), 1.7);
    const { x, y } = place(distance, 0.2 + distance * 0.45);
    const isKnot = distance > 0.25 && random() < 0.045;
    const [r, g, b] = isKnot
      ? knotColor
      : mixColor(coreColor, armColor, smoothstep(0.08, 0.5, distance));
    const alpha = isKnot ? 0.55 : (0.6 - distance * 0.42) * (0.3 + random() * 0.7);
    const radius = isKnot ? 1 + random() * 1.4 : 0.4 + random() * 0.8;
    ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  // Bright central bulge.
  const [r, g, b] = coreColor;
  const core = ctx.createRadialGradient(center, center, 0, center, center, reach * 0.34);
  core.addColorStop(0, "rgba(255, 252, 240, 1)");
  core.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.75)`);
  core.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.16)`);
  core.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(center, center, reach * 0.34, 0, TAU);
  ctx.fill();

  return canvas;
};

/* ------------------------------ planets ---------------------------- */

// Each surface returns the unlit colour at a point on the unit sphere.

const gasSurface = (nx, ny, nz, hue, seed) => {
  const swirl = fbm(nx * 1.6, ny * 5, nz * 1.6, seed, 4);
  const detail = fbm(nx * 5, ny * 16, nz * 5, seed + 50, 3);
  const band = Math.sin(ny * 8 + swirl * 5.5) * 0.5 + 0.5;
  return hslToRgb(
    hue + (band - 0.5) * 26,
    58 + band * 22,
    34 + band * 30 + (detail - 0.5) * 20
  );
};

const rockySurface = (nx, ny, nz, hue, seed) => {
  const height = fbm(nx * 2.3, ny * 2.3, nz * 2.3, seed, 5);
  const ridges = Math.abs(fbm(nx * 5, ny * 5, nz * 5, seed + 50, 4) - 0.5) * 2;
  return hslToRgb(
    hue + (height - 0.5) * 50,
    36 + height * 34,
    18 + height * 46 - (1 - ridges) * 10
  );
};

const terranSurface = (nx, ny, nz, hue, seed) => {
  const height = fbm(nx * 1.9, ny * 1.9, nz * 1.9, seed, 5);
  const ice = Math.abs(ny) + (fbm(nx * 4, ny * 4, nz * 4, seed + 70, 3) - 0.5) * 0.25;
  const clouds = fbm(nx * 3.1 + 7, ny * 4.4, nz * 3.1, seed + 90, 4);

  let color;
  if (ice > 0.86) {
    color = [236, 244, 255];
  } else if (height > 0.515) {
    // Land: lowlands are green, highlands fade to dry brown.
    const altitude = smoothstep(0.515, 0.7, height);
    color = mixColor([46, 132, 74], [150, 124, 84], altitude);
  } else {
    // Ocean: shallows are lighter than the deep.
    const depth = smoothstep(0.3, 0.515, height);
    color = mixColor(hslToRgb(hue + 12, 78, 22), hslToRgb(hue - 8, 74, 46), depth);
  }
  return mixColor(color, [255, 255, 255], smoothstep(0.54, 0.68, clouds) * 0.85);
};

const SURFACES = {
  gas: gasSurface,
  rocky: rockySurface,
  terran: terranSurface,
};

// The sun sits up and to the left of every planet, slightly toward the viewer.
const LIGHT = (() => {
  const x = -0.56;
  const y = -0.6;
  const z = 0.57;
  const length = Math.hypot(x, y, z);
  return { x: x / length, y: y / length, z: z / length };
})();

// Sprites are drawn at twice their on-screen size so they stay sharp on
// high-density displays.
export const PLANET_SPRITE_SCALE = 2;

/**
 * A lit, textured sphere: day side, soft terminator into night, and a thin
 * glowing atmosphere along the sunlit edge.
 */
export const createPlanetSprite = (radius, { surface, hue, seed }) => {
  const r = radius * PLANET_SPRITE_SCALE;
  const size = Math.ceil(r * 2) + 4;
  const center = size / 2;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const pixels = image.data;
  const colorAt = SURFACES[surface];
  const atmosphere = hslToRgb(hue, 85, 74);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5 - center) / r;
      const ny = (py + 0.5 - center) / r;
      const distance = Math.hypot(nx, ny);
      if (distance > 1.01) continue;

      const nz = Math.sqrt(Math.max(0, 1 - distance * distance));
      const lit = Math.max(0, nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z);
      const shade = 0.05 + 0.95 * Math.pow(lit, 0.85);
      const rim = Math.pow(1 - nz, 2.6) * (0.25 + lit) * 0.75;
      const color = colorAt(nx, ny, nz, hue, seed);

      const i = (py * size + px) * 4;
      pixels[i] = Math.min(255, color[0] * shade + atmosphere[0] * rim);
      pixels[i + 1] = Math.min(255, color[1] * shade + atmosphere[1] * rim);
      pixels[i + 2] = Math.min(255, color[2] * shade + atmosphere[2] * rim);
      // Soften the outline by one pixel so the edge is not jagged.
      pixels[i + 3] = 255 * clamp01((1 - distance) * r + 0.5);
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
};

/* ---------------------------- black hole ---------------------------- */

// Coolest (outer) to hottest (inner) gas.
const DISK_RAMP = [
  [0, [120, 28, 14]],
  [0.35, [232, 104, 36]],
  [0.7, [255, 190, 110]],
  [1, [255, 246, 226]],
];

const rampColor = (ramp, t) => {
  const value = clamp01(t);
  for (let i = 1; i < ramp.length; i++) {
    if (value <= ramp[i][0]) {
      const [from, a] = ramp[i - 1];
      const [to, b] = ramp[i];
      return mixColor(a, b, (value - from) / (to - from));
    }
  }
  return ramp[ramp.length - 1][1];
};

// How much wider than the shadow the sprite is, to fit the disk and glow.
const BLACK_HOLE_REACH = 3.7;
const BLACK_HOLE_HEIGHT = 2.4;
const DISK_FLATNESS = 0.15; // the disk is seen almost edge-on

/**
 * A black hole the way telescopes and films show one: a black shadow, a thin
 * bright photon ring hugging it, a flat accretion disk crossing in front, and
 * the far side of that disk bent by gravity into an arc over the top and a
 * thinner one underneath. The side of the disk spinning toward the viewer
 * (left) is brighter. `radius` is the radius of the shadow.
 */
export const createBlackHoleSprite = (radius, seed) => {
  const r = radius * PLANET_SPRITE_SCALE;
  const width = Math.ceil(r * BLACK_HOLE_REACH * 2);
  const height = Math.ceil(r * BLACK_HOLE_HEIGHT * 2);
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(width, height);
  const pixels = image.data;

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const x = (px + 0.5 - width / 2) / r;
      const y = (py + 0.5 - height / 2) / r;
      const rho = Math.hypot(x, y);
      const angle = Math.atan2(y, x);
      const towardViewer = lerp(1.45, 0.4, clamp01((x + 3) / 6));

      let light = 0;
      let heat = 0;
      const add = (amount, temperature) => {
        light += amount;
        heat += amount * temperature;
      };

      // The disk itself: a flat ellipse of streaky gas, hottest at its
      // inner edge. Its far half is hidden where it passes behind the hole.
      const d = Math.hypot(x, y / DISK_FLATNESS);
      const nearSide = y > 0;
      if (d > 1.3 && d < 3.7 && (nearSide || rho > 1.04)) {
        const band =
          smoothstep(1.3, 1.55, d) * (1 - smoothstep(2.3, 3.6, d));
        const streaks =
          0.45 +
          0.75 * fbm(d * 6.5, Math.atan2(y / DISK_FLATNESS, x) * 1.3, 0, seed, 4);
        add(band * streaks * towardViewer * 1.25, 1 - (d - 1.3) / 2.1);
      }

      // The far side of the disk, lensed into a tall arc over the top of
      // the shadow and a shallower one underneath.
      if (rho > 1 && rho < 2) {
        const lift = Math.sin(angle);
        const reach =
          lift < 0 ? 0.14 + 0.62 * Math.pow(-lift, 0.8) : 0.12 + 0.2 * lift;
        const depth = (rho - 1) / reach;
        const arc = smoothstep(0, 0.12, depth) * (1 - smoothstep(0.5, 1, depth));
        const streaks = 0.55 + 0.6 * fbm(rho * 9, angle * 1.5, 4, seed + 31, 3);
        add(arc * streaks * towardViewer, 0.95 - depth * 0.6);
      }

      // The photon ring: a razor-thin circle of light right at the edge.
      const ringOffset = (rho - 1.035) / 0.022;
      add(Math.exp(-ringOffset * ringOffset) * 1.3 * towardViewer, 1);

      // Soft glow of hot gas around everything.
      if (rho > 1) add(Math.exp(-(rho - 1) * 2.1) * 0.2, 0.45);

      // The shadow is solid black, except where the near side of the disk
      // passes in front of it.
      const shadow = clamp01((1 - rho) * r + 0.5);
      const glow = clamp01(light);
      const alpha = Math.max(glow, shadow);
      if (alpha <= 0) continue;

      const color = rampColor(DISK_RAMP, light > 0 ? heat / light : 0);
      const overexposed = clamp01(light - 1) * 120;
      const scale = glow / alpha;
      const i = (py * width + px) * 4;
      pixels[i] = Math.min(255, (color[0] + overexposed) * scale);
      pixels[i + 1] = Math.min(255, (color[1] + overexposed) * scale);
      pixels[i + 2] = Math.min(255, (color[2] + overexposed) * scale);
      pixels[i + 3] = 255 * alpha;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
};
