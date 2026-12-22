import { bodies, routes, worldBounds } from "./world";
import { isDesktopView, TRAIL_LIFETIME } from "./engine";
import { KNIGHT_HEIGHT, KNIGHT_ROWS, KNIGHT_WIDTH } from "@/lib/knightSprite";
import {
  createGalaxySprite,
  createNebulaTile,
  createPlanetSprite,
  createStarTile,
  PLANET_SPRITE_SCALE,
} from "./textures";

// Canvas drawing for the explorable galaxy. Everything here is read-only
// with respect to the game state: renderGame() draws one frame of it.

const TAU = Math.PI * 2;
const PIXEL_FONT = '"Press Start 2P", ui-monospace, monospace';
const BODY_FONT = "Inter, system-ui, sans-serif";
const SPACE_TOP = "#02030a";
const SPACE_BOTTOM = "#0a0b1e";
const GOLD = "250, 204, 21";
const GREEN = "74, 222, 128";

// The sky is built from layers that slide at different speeds as the camera
// moves (parallax): the slower a layer, the further away it feels.

// Glowing gas clouds. `span` is how wide one repeat is drawn on screen.
const NEBULA_LAYERS = [
  {
    size: 512,
    seed: 11,
    span: 2200,
    parallax: 0.05,
    palette: {
      a: [64, 50, 176],
      b: [24, 110, 158],
      hot: [222, 132, 226],
      opacity: 0.6,
    },
  },
  {
    size: 512,
    seed: 29,
    span: 3100,
    parallax: 0.12,
    palette: {
      a: [158, 46, 116],
      b: [76, 54, 178],
      hot: [255, 178, 138],
      opacity: 0.5,
    },
  },
];

// Fixed stars, drawn once into tiles.
const STAR_TILES = [
  { size: 1024, seed: 3, parallax: 0.03, counts: { faint: 900, soft: 40, bright: 0 } },
  { size: 1024, seed: 5, parallax: 0.08, counts: { faint: 350, soft: 60, bright: 5 } },
];

// Distant spiral galaxies. They barely move, like landmarks in the sky.
const GALAXIES = [
  {
    x: 400,
    y: -3150,
    size: 560,
    tilt: -0.5,
    squash: 0.45,
    seed: 41,
    options: {
      arms: 2,
      twist: 5.2,
      coreColor: [255, 232, 190],
      armColor: [170, 200, 255],
      knotColor: [255, 120, 170],
    },
  },
  {
    x: 7200,
    y: 3900,
    size: 300,
    tilt: 0.7,
    squash: 0.34,
    seed: 77,
    options: {
      arms: 3,
      twist: 4.2,
      coreColor: [255, 214, 170],
      armColor: [214, 180, 255],
      knotColor: [120, 220, 255],
    },
  },
];
const GALAXY_PARALLAX = 0.1;
const GALAXY_TEXTURE_SIZE = 640;

// A few moving stars on top: they twinkle, and stretch into streaks at speed.
const DRIFT_LAYERS = [
  { count: 36, parallax: 0.14, size: 1, alpha: 0.5 },
  { count: 30, parallax: 0.22, size: 1.5, alpha: 0.75 },
  { count: 22, parallax: 0.34, size: 2.2, alpha: 0.95 },
];

// Positions are fractions of the viewport, so these stars wrap around the
// screen as the camera moves and never run out.
const DRIFT_STARS = DRIFT_LAYERS.flatMap((layer) =>
  Array.from({ length: layer.count }, () => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * TAU,
    twinkle: 0.5 + Math.random() * 1.5,
    layer,
  }))
);

const mod = (value, size) => ((value % size) + size) % size;

// The artwork takes a moment to generate, so it is built one piece per
// frame (stars first, then galaxies, then the nebulae) rather than freezing
// the page while everything is made at once.
const backdrop = { starTiles: [], galaxies: [], nebulae: [] };
const pendingArt = [
  ...STAR_TILES.map((layer) => () => {
    backdrop.starTiles.push({
      ...layer,
      tile: createStarTile(layer.size, layer.seed, layer.counts),
    });
  }),
  ...GALAXIES.map((galaxy) => () => {
    backdrop.galaxies.push({
      ...galaxy,
      sprite: createGalaxySprite(GALAXY_TEXTURE_SIZE, galaxy.seed, galaxy.options),
    });
  }),
  ...NEBULA_LAYERS.map((layer) => () => {
    backdrop.nebulae.push({
      ...layer,
      tile: createNebulaTile(layer.size, layer.seed, layer.palette),
    });
  }),
];
const buildNextArt = () => {
  const build = pendingArt.shift();
  if (build) build();
};

const planetSprites = new Map();
const getPlanetSprite = (body) => {
  if (!planetSprites.has(body.id)) {
    planetSprites.set(body.id, createPlanetSprite(body.radius, body));
  }
  return planetSprites.get(body.id);
};

// Repeat a tile across the whole view, shifted by the camera.
const SKY_VEIL = "rgba(4, 5, 16, 0.3)";

const drawTiled = (ctx, tile, span, offsetX, offsetY, view) => {
  // Whole-pixel positions keep neighbouring repeats flush, with no seam.
  const startX = -Math.floor(mod(offsetX, span));
  const startY = -Math.floor(mod(offsetY, span));
  for (let x = startX; x < view.w; x += span) {
    for (let y = startY; y < view.h; y += span) {
      ctx.drawImage(tile, x, y, span, span);
    }
  }
};

const drawGalaxy = (ctx, galaxy, view, cam) => {
  const x = (galaxy.x - cam.x) * GALAXY_PARALLAX + view.w / 2;
  const y = (galaxy.y - cam.y) * GALAXY_PARALLAX + view.h / 2;
  const reach = galaxy.size / 2;
  if (x + reach < 0 || x - reach > view.w) return;
  if (y + reach < 0 || y - reach > view.h) return;

  // Tilting and squashing the face-on sprite makes it look seen at an angle.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(galaxy.tilt);
  ctx.scale(1, galaxy.squash);
  ctx.drawImage(galaxy.sprite, -reach, -reach, galaxy.size, galaxy.size);
  ctx.restore();
};

const drawBackground = (ctx, game, time) => {
  const { view, cam, ship } = game;
  const { w, h } = view;
  buildNextArt();
  const { nebulae, starTiles, galaxies } = backdrop;

  const space = ctx.createLinearGradient(0, 0, 0, h);
  space.addColorStop(0, SPACE_TOP);
  space.addColorStop(1, SPACE_BOTTOM);
  ctx.fillStyle = space;
  ctx.fillRect(0, 0, w, h);

  starTiles.forEach((layer) => {
    drawTiled(
      ctx,
      layer.tile,
      layer.size,
      cam.x * layer.parallax,
      cam.y * layer.parallax,
      view
    );
  });

  // "screen" lets overlapping light add up without washing out to white.
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  galaxies.forEach((galaxy) => drawGalaxy(ctx, galaxy, view, cam));
  nebulae.forEach((layer) => {
    drawTiled(
      ctx,
      layer.tile,
      layer.span,
      cam.x * layer.parallax,
      cam.y * layer.parallax,
      view
    );
  });
  ctx.restore();

  // The sky is scenery: a dark veil keeps it quieter than the planets.
  ctx.fillStyle = SKY_VEIL;
  ctx.fillRect(0, 0, w, h);

  // At speed the stars stretch into streaks along the direction of travel.
  const speed = Math.hypot(ship.vx, ship.vy);
  const streak = speed > 380 ? (speed - 380) * 0.05 : 0;

  DRIFT_STARS.forEach((star) => {
    const { parallax, size, alpha } = star.layer;
    const x = mod(star.x * w - cam.x * parallax, w);
    const y = mod(star.y * h - cam.y * parallax, h);
    const opacity =
      alpha * (0.65 + 0.35 * Math.sin(time * star.twinkle + star.phase));
    const color = `rgba(215, 226, 255, ${opacity.toFixed(3)})`;

    if (streak > 0) {
      const length = streak * parallax * 5;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (ship.vx / speed) * length, y + (ship.vy / speed) * length);
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, size, size);
    }
  });

  // Darken the corners a little, like a photograph.
  const vignette = ctx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.35,
    w / 2,
    h / 2,
    Math.hypot(w, h) / 2
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(0, 0, 0, 0.5)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
};

const drawRoutes = (ctx, toScreen, time) => {
  ctx.save();
  ctx.strokeStyle = "rgba(148, 163, 255, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 12]);
  ctx.lineDashOffset = -time * 18;
  routes.forEach(([from, to]) => {
    const a = toScreen(from);
    const b = toScreen(to);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  });
  ctx.restore();
};

// Saturn-style rings: a few bands of different width and brightness.
const RING_BANDS = [
  { reach: 1.5, width: 7, alpha: 0.55 },
  { reach: 1.68, width: 3, alpha: 0.8 },
  { reach: 1.86, width: 6, alpha: 0.4 },
];

// Drawn in two halves so the planet can sit between them.
const drawRingHalf = (ctx, body, x, y, front) => {
  RING_BANDS.forEach((band) => {
    const alpha = band.alpha * (front ? 1 : 0.6);
    ctx.strokeStyle = `hsla(${body.hue}, 45%, 82%, ${alpha})`;
    ctx.lineWidth = band.width;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      body.radius * band.reach,
      body.radius * band.reach * 0.28,
      -0.35,
      front ? 0 : Math.PI,
      front ? Math.PI : TAU
    );
    ctx.stroke();
  });
};

const drawMoon = (ctx, x, y, radius) => {
  // Lit from the upper left, like the planets.
  const surface = ctx.createRadialGradient(
    x - radius * 0.4,
    y - radius * 0.45,
    radius * 0.1,
    x,
    y,
    radius
  );
  surface.addColorStop(0, "#f1f3f8");
  surface.addColorStop(0.6, "#9aa1b5");
  surface.addColorStop(1, "#23273a");
  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();
};

const drawPlanet = (ctx, body, x, y, time) => {
  const r = body.radius;

  if (body.ring) drawRingHalf(ctx, body, x, y, false);

  const sprite = getPlanetSprite(body);
  const size = sprite.width / PLANET_SPRITE_SCALE;
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);

  if (body.ring) drawRingHalf(ctx, body, x, y, true);

  for (let moon = 0; moon < body.moons; moon++) {
    const angle = time * (0.35 + moon * 0.2) + moon * 2.4;
    const orbit = r * 1.6 + moon * 18;
    drawMoon(
      ctx,
      x + Math.cos(angle) * orbit,
      y + Math.sin(angle) * orbit * 0.45,
      6 + moon * 2
    );
  }
};

// The contact stop is a black hole: a dark disc wrapped in a glowing
// accretion disk, brighter on the side spinning toward the viewer.
const DISK_TILT = -0.22;
const DISK_SQUASH = 0.3; // how edge-on the disk is seen
const DISK_BANDS = [
  { reach: 2.45, width: 0.1, alpha: 0.35 },
  { reach: 2.1, width: 0.2, alpha: 0.6 },
  { reach: 1.75, width: 0.22, alpha: 0.85 },
  { reach: 1.42, width: 0.2, alpha: 1 },
];

const diskGradient = (ctx, r, alpha) => {
  const gradient = ctx.createLinearGradient(-r * 2.5, 0, r * 2.5, 0);
  gradient.addColorStop(0, `rgba(255, 244, 214, ${alpha})`);
  gradient.addColorStop(0.35, `rgba(255, 186, 92, ${alpha})`);
  gradient.addColorStop(0.7, `rgba(240, 110, 48, ${alpha * 0.8})`);
  gradient.addColorStop(1, `rgba(150, 40, 30, ${alpha * 0.45})`);
  return gradient;
};

// Drawn in two halves so the hole can sit between them.
const drawDiskHalf = (ctx, r, time, front) => {
  const start = front ? 0 : Math.PI;
  DISK_BANDS.forEach((band) => {
    ctx.strokeStyle = diskGradient(ctx, r, band.alpha * (front ? 1 : 0.75));
    ctx.lineWidth = r * band.width;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * band.reach, r * band.reach * DISK_SQUASH, 0, start, start + Math.PI);
    ctx.stroke();
  });

  // Bright clumps of gas circling the hole, faster the closer in they are.
  DISK_BANDS.forEach((band, i) => {
    const angle = (time * (1.5 - i * 0.3) + i * 1.7) % TAU;
    if (angle > Math.PI !== !front) return;
    ctx.strokeStyle = "rgba(255, 250, 235, 0.8)";
    ctx.lineWidth = r * 0.05;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      r * band.reach,
      r * band.reach * DISK_SQUASH,
      0,
      angle,
      Math.min(angle + 0.45, front ? Math.PI : TAU)
    );
    ctx.stroke();
  });
};

const drawBlackHole = (ctx, body, x, y, time) => {
  const r = body.radius;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(DISK_TILT);
  ctx.lineCap = "round";

  drawDiskHalf(ctx, r, time, false);

  // Light from the far side of the disk, bent up and over the hole.
  const arc = ctx.createLinearGradient(-r * 1.3, 0, r * 1.3, 0);
  arc.addColorStop(0, "rgba(255, 240, 205, 0.95)");
  arc.addColorStop(0.55, "rgba(255, 170, 80, 0.85)");
  arc.addColorStop(1, "rgba(200, 70, 40, 0.55)");
  ctx.strokeStyle = arc;
  ctx.lineWidth = r * 0.2;
  ctx.shadowColor = "rgba(255, 170, 80, 0.9)";
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.12, 0, TAU);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // The event horizon: nothing comes back out.
  ctx.fillStyle = "#000000";
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.04, 0, TAU);
  ctx.fill();

  drawDiskHalf(ctx, r, time, true);
  ctx.restore();
};

// Name plate under each stop: solid enough to read over anything.
const drawBodyLabel = (ctx, body, x, top, visited) => {
  const accent = visited ? GREEN : GOLD;
  ctx.textAlign = "center";
  ctx.font = `700 18px ${BODY_FONT}`;
  const width = Math.max(ctx.measureText(body.name).width + 32, 120);
  const height = 58;

  ctx.fillStyle = "rgba(8, 10, 26, 0.88)";
  ctx.fillRect(x - width / 2, top, width, height);
  ctx.strokeStyle = `rgba(${accent}, 0.55)`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - width / 2, top, width, height);

  ctx.fillStyle = "#ffffff";
  ctx.fillText(body.name, x, top + 45);
  ctx.font = `10px ${PIXEL_FONT}`;
  ctx.fillStyle = `rgb(${accent})`;
  ctx.fillText(body.label, x, top + 22);
};

const drawBody = (ctx, game, body, point, time) => {
  const { w, h } = game.view;
  const reach = body.dock + 40;
  if (
    point.x + reach < 0 ||
    point.x - reach > w ||
    point.y + reach < 0 ||
    point.y - reach > h
  ) {
    return;
  }

  const { x, y } = point;
  const r = body.radius;
  const active = game.activeId === body.id;
  const visited = game.visited.has(body.id);

  // A pocket of dark, empty space around each stop, so the planet and its
  // label never compete with the nebula behind them.
  const clearing = ctx.createRadialGradient(x, y, r, x, y, body.dock + 40);
  clearing.addColorStop(0, "rgba(4, 5, 16, 0.78)");
  clearing.addColorStop(0.6, "rgba(4, 5, 16, 0.5)");
  clearing.addColorStop(1, "rgba(4, 5, 16, 0)");
  ctx.fillStyle = clearing;
  ctx.beginPath();
  ctx.arc(x, y, body.dock + 40, 0, TAU);
  ctx.fill();

  // Atmosphere: a tight bright rim that fades into a wide soft glow.
  const pulse = active ? 0.06 * Math.sin(time * 2.2) : 0;
  const halo = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.4);
  halo.addColorStop(0, `hsla(${body.hue}, 95%, 72%, ${(active ? 0.7 : 0.5) + pulse})`);
  halo.addColorStop(0.18, `hsla(${body.hue}, 90%, 64%, ${active ? 0.34 : 0.22})`);
  halo.addColorStop(1, `hsla(${body.hue}, 85%, 60%, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.4, 0, TAU);
  ctx.fill();

  if (body.kind === "contact") drawBlackHole(ctx, body, x, y, time);
  else drawPlanet(ctx, body, x, y, time);

  // Slowly turning dock ring: gold while docked, green once visited.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15);
  ctx.setLineDash([6, 10]);
  ctx.lineWidth = 1.5;
  if (active) ctx.strokeStyle = `rgba(${GOLD}, 0.9)`;
  else if (visited) ctx.strokeStyle = `rgba(${GREEN}, 0.45)`;
  else ctx.strokeStyle = "rgba(226, 232, 255, 0.22)";
  ctx.beginPath();
  ctx.arc(0, 0, body.dock, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // On a phone the intro card covers the space under the home planet, so
  // the name plates wait until launch.
  if (game.started || isDesktopView(game.view)) {
    drawBodyLabel(ctx, body, x, y + r + 26, visited);
  }
};

const drawTrail = (ctx, game, toScreen) => {
  game.trail.forEach((point) => {
    const life = 1 - point.age / TRAIL_LIFETIME;
    if (life <= 0) return;
    const { x, y } = toScreen(point);
    ctx.fillStyle = `rgba(${GOLD}, ${(life * 0.55).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + life * 3, 0, TAU);
    ctx.fill();
  });
};

// The pilot is the knight from the classic page, flying by jetpack.
const KNIGHT_PIXEL = 3;
const KNIGHT_COLORS = {
  p: "#8b7cf6",
  c: "#8b7cf6",
  a: "#aab4c5",
  A: "#647590",
  d: "#0e1526",
  g: `rgb(${GOLD})`,
};

let knightSprite = null;
const getKnightSprite = () => {
  if (!knightSprite) {
    knightSprite = document.createElement("canvas");
    knightSprite.width = KNIGHT_WIDTH * KNIGHT_PIXEL;
    knightSprite.height = KNIGHT_HEIGHT * KNIGHT_PIXEL;
    const pixels = knightSprite.getContext("2d");
    KNIGHT_ROWS.forEach((row, py) => {
      [...row].forEach((pixel, px) => {
        if (pixel === ".") return;
        pixels.fillStyle = KNIGHT_COLORS[pixel];
        pixels.fillRect(
          px * KNIGHT_PIXEL,
          py * KNIGHT_PIXEL,
          KNIGHT_PIXEL,
          KNIGHT_PIXEL
        );
      });
    });
  }
  return knightSprite;
};

const drawShip = (ctx, game, toScreen) => {
  const { ship } = game;
  const { x, y } = toScreen(ship);
  const sprite = getKnightSprite();
  const halfW = sprite.width / 2;
  const halfH = sprite.height / 2;

  ctx.save();
  ctx.translate(x, y);
  // The sprite is drawn head up, so a quarter turn points the head (and the
  // jetpack flame behind the feet) along the direction of travel.
  ctx.rotate(ship.angle + Math.PI / 2);

  if (ship.thrusting) {
    const flame = 12 + Math.random() * 12;
    ctx.fillStyle = `rgba(${GOLD}, 0.9)`;
    ctx.beginPath();
    ctx.moveTo(-7, halfH - 2);
    ctx.lineTo(0, halfH + flame);
    ctx.lineTo(7, halfH - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.moveTo(-3.5, halfH - 2);
    ctx.lineTo(0, halfH + flame * 0.5);
    ctx.lineTo(3.5, halfH - 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowColor = "rgba(139, 124, 246, 0.95)";
  ctx.shadowBlur = 16;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, -halfW, -halfH);
  ctx.restore();
};

const INDICATOR_LABELS = {
  about: "ABOUT",
  experience: "EXPERIENCE",
  project: "PROJECTS",
  contact: "CONTACT",
};

// For each section, the nearest planet not yet visited.
const nextUnvisitedByKind = (game) => {
  const nearest = new Map();
  bodies.forEach((body) => {
    if (game.visited.has(body.id)) return;
    const distance = Math.hypot(game.ship.x - body.x, game.ship.y - body.y);
    const current = nearest.get(body.kind);
    if (!current || distance < current.distance) {
      nearest.set(body.kind, { body, distance });
    }
  });
  return [...nearest.values()].map((entry) => entry.body);
};

// Arrows along the screen edge pointing at off-screen places still to see.
const drawIndicators = (ctx, game, toScreen) => {
  const { w, h } = game.view;
  const margin = 30;
  const top = isDesktopView(game.view) ? 84 : 124;
  const centerX = w / 2;
  const centerY = (top + h - margin) / 2;
  const halfW = w / 2 - margin;
  const halfH = (h - margin - top) / 2;

  nextUnvisitedByKind(game).forEach((body) => {
    const point = toScreen(body);
    const onScreen =
      point.x >= 0 && point.x <= w && point.y >= top && point.y <= h;
    if (onScreen) return;

    const dx = point.x - centerX;
    const dy = point.y - centerY;

    const scale = Math.min(
      halfW / Math.max(Math.abs(dx), 1),
      halfH / Math.max(Math.abs(dy), 1)
    );
    const x = centerX + dx * scale;
    let y = centerY + dy * scale;
    const angle = Math.atan2(dy, dx);

    // Keep arrows from landing on top of the minimap.
    if (isDesktopView(game.view)) {
      const map = minimapRect(game.view);
      if (x < map.left + map.width + 60) y = Math.min(y, map.top - 24);
    }
    const color = `hsl(${body.hue}, 90%, 68%)`;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Keep the label fully on screen whichever edge the arrow sits on.
    const label = INDICATOR_LABELS[body.kind];
    ctx.font = `8px ${PIXEL_FONT}`;
    const labelWidth = ctx.measureText(label).width;
    const inset = margin + 16 + labelWidth / 2;
    const labelX = Math.min(
      Math.max(x - Math.cos(angle) * 26, inset),
      w - inset
    );
    const labelY = y - Math.sin(angle) * 22 + 4;
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(label, labelX, labelY);
  });
};

const MINIMAP_WIDTH = 150;
const MINIMAP_MARGIN = 20;

// The minimap sits in the bottom-left corner, sized to the world's shape.
const minimapRect = (view) => {
  const worldW = worldBounds.maxX - worldBounds.minX;
  const worldH = worldBounds.maxY - worldBounds.minY;
  const height = (MINIMAP_WIDTH * worldH) / worldW;
  return {
    left: MINIMAP_MARGIN,
    top: view.h - height - MINIMAP_MARGIN,
    width: MINIMAP_WIDTH,
    height,
  };
};

const drawMinimap = (ctx, game) => {
  const { left, top: topEdge, width, height } = minimapRect(game.view);
  const worldW = worldBounds.maxX - worldBounds.minX;
  const worldH = worldBounds.maxY - worldBounds.minY;
  const place = (point) => ({
    x: left + ((point.x - worldBounds.minX) / worldW) * width,
    y: topEdge + ((point.y - worldBounds.minY) / worldH) * height,
  });

  ctx.fillStyle = "rgba(8, 10, 26, 0.78)";
  ctx.fillRect(left, topEdge, width, height);
  ctx.strokeStyle = "rgba(148, 163, 255, 0.4)";
  ctx.lineWidth = 2;
  ctx.strokeRect(left, topEdge, width, height);

  bodies.forEach((body) => {
    const { x, y } = place(body);
    const color = `hsl(${body.hue}, 90%, 68%)`;
    ctx.beginPath();
    ctx.arc(x, y, body.kind === "about" ? 4.5 : 3.5, 0, TAU);
    if (game.visited.has(body.id)) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  const ship = place(game.ship);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(ship.x - 2.5, ship.y - 2.5, 5, 5);
};

export const renderGame = (ctx, game, time) => {
  const { view, cam } = game;
  const toScreen = (point) => ({
    x: point.x - cam.x + view.w / 2,
    y: point.y - cam.y + view.h / 2,
  });

  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  drawBackground(ctx, game, time);
  drawRoutes(ctx, toScreen, time);
  bodies.forEach((body) => drawBody(ctx, game, body, toScreen(body), time));
  drawTrail(ctx, game, toScreen);
  drawShip(ctx, game, toScreen);

  if (game.started) {
    drawIndicators(ctx, game, toScreen);
    if (isDesktopView(game.view)) drawMinimap(ctx, game);
  }
};
