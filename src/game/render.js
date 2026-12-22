import { bodies, routes, worldBounds } from "./world";
import { isDesktopView, TRAIL_LIFETIME } from "./engine";

// Canvas drawing for the explorable galaxy. Everything here is read-only
// with respect to the game state: renderGame() draws one frame of it.

const TAU = Math.PI * 2;
const PIXEL_FONT = '"Press Start 2P", ui-monospace, monospace';
const BODY_FONT = "Inter, system-ui, sans-serif";
const SPACE_COLOR = "#050714";
const GOLD = "250, 204, 21";
const GREEN = "74, 222, 128";

const STAR_LAYERS = [
  { count: 70, parallax: 0.08, size: 1, alpha: 0.45 },
  { count: 50, parallax: 0.18, size: 1.5, alpha: 0.7 },
  { count: 30, parallax: 0.32, size: 2.2, alpha: 0.95 },
];

// Star positions are fractions of the viewport, so they wrap around the
// screen as the camera moves and never run out.
const STARS = STAR_LAYERS.flatMap((layer) =>
  Array.from({ length: layer.count }, () => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * TAU,
    twinkle: 0.5 + Math.random() * 1.5,
    layer,
  }))
);

const NEBULAE = [
  { x: -500, y: -450, radius: 900, hue: 265 },
  { x: 1500, y: 350, radius: 1000, hue: 199 },
  { x: -1400, y: 300, radius: 900, hue: 187 },
  { x: 1000, y: 1900, radius: 950, hue: 330 },
  { x: 200, y: -1300, radius: 800, hue: 225 },
];
const NEBULA_PARALLAX = 0.5;

const mod = (value, size) => ((value % size) + size) % size;

const drawBackground = (ctx, game, time) => {
  const { view, cam, ship } = game;
  const { w, h } = view;

  ctx.fillStyle = SPACE_COLOR;
  ctx.fillRect(0, 0, w, h);

  NEBULAE.forEach((nebula) => {
    const x = (nebula.x - cam.x) * NEBULA_PARALLAX + w / 2;
    const y = (nebula.y - cam.y) * NEBULA_PARALLAX + h / 2;
    const r = nebula.radius;
    if (x + r < 0 || x - r > w || y + r < 0 || y - r > h) return;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, `hsla(${nebula.hue}, 80%, 55%, 0.17)`);
    gradient.addColorStop(1, `hsla(${nebula.hue}, 80%, 55%, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  });

  // At speed the stars stretch into streaks along the direction of travel.
  const speed = Math.hypot(ship.vx, ship.vy);
  const streak = speed > 380 ? (speed - 380) * 0.05 : 0;

  STARS.forEach((star) => {
    const { parallax, size, alpha } = star.layer;
    const x = mod(star.x * w - cam.x * parallax, w);
    const y = mod(star.y * h - cam.y * parallax, h);
    const opacity =
      alpha * (0.65 + 0.35 * Math.sin(time * star.twinkle + star.phase));
    const color = `rgba(205, 218, 255, ${opacity.toFixed(3)})`;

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

const drawRingHalf = (ctx, body, x, y, front) => {
  ctx.strokeStyle = `hsla(${body.hue}, 70%, 80%, ${front ? 0.8 : 0.45})`;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(
    x,
    y,
    body.radius * 1.75,
    body.radius * 0.5,
    -0.35,
    front ? 0 : Math.PI,
    front ? Math.PI : TAU
  );
  ctx.stroke();
};

const drawPlanet = (ctx, body, x, y, time) => {
  const { radius: r, hue } = body;

  if (body.ring) drawRingHalf(ctx, body, x, y, false);

  // Lit from the upper left.
  const surface = ctx.createRadialGradient(
    x - r * 0.4,
    y - r * 0.45,
    r * 0.05,
    x,
    y,
    r * 1.05
  );
  surface.addColorStop(0, `hsl(${hue}, 90%, 82%)`);
  surface.addColorStop(0.45, `hsl(${hue}, 72%, 56%)`);
  surface.addColorStop(1, `hsl(${hue}, 65%, 14%)`);
  ctx.fillStyle = surface;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();

  // Cloud bands, clipped to the disc.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.clip();
  ctx.fillStyle = `hsla(${hue}, 60%, 18%, 0.24)`;
  body.bands.forEach((band) => {
    ctx.beginPath();
    ctx.ellipse(x, y + band.offset * r, r * 1.15, band.height * r, -0.2, 0, TAU);
    ctx.fill();
  });
  ctx.restore();

  if (body.ring) drawRingHalf(ctx, body, x, y, true);

  for (let moon = 0; moon < body.moons; moon++) {
    const angle = time * (0.35 + moon * 0.2) + moon * 2.4;
    const orbit = r * 1.6 + moon * 18;
    ctx.fillStyle = `hsl(${hue}, 40%, 82%)`;
    ctx.beginPath();
    ctx.arc(
      x + Math.cos(angle) * orbit,
      y + Math.sin(angle) * orbit * 0.45,
      5 + moon * 2,
      0,
      TAU
    );
    ctx.fill();
  }
};

// The contact stop is a beacon, not a planet: a bright core sending out rings.
const drawBeacon = (ctx, body, x, y, time) => {
  const { radius: r, hue } = body;

  for (let ring = 0; ring < 3; ring++) {
    const phase = (time * 0.45 + ring / 3) % 1;
    ctx.strokeStyle = `hsla(${hue}, 90%, 70%, ${(1 - phase) * 0.7})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.5 + phase * r * 1.7, 0, TAU);
    ctx.stroke();
  }

  const core = ctx.createRadialGradient(x, y, 0, x, y, r * 0.6);
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.5, `hsl(${hue}, 90%, 70%)`);
  core.addColorStop(1, `hsl(${hue}, 80%, 35%)`);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.6, 0, TAU);
  ctx.fill();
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

  const halo = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.4);
  halo.addColorStop(0, `hsla(${body.hue}, 85%, 62%, ${active ? 0.5 : 0.3})`);
  halo.addColorStop(1, `hsla(${body.hue}, 85%, 62%, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.4, 0, TAU);
  ctx.fill();

  if (body.kind === "contact") drawBeacon(ctx, body, x, y, time);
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

  ctx.textAlign = "center";
  ctx.font = `9px ${PIXEL_FONT}`;
  ctx.fillStyle = visited ? `rgba(${GREEN}, 0.95)` : `rgba(${GOLD}, 0.95)`;
  ctx.fillText(body.label, x, y + r + 36);
  ctx.font = `600 15px ${BODY_FONT}`;
  ctx.fillStyle = "#e8ecff";
  ctx.fillText(body.name, x, y + r + 58);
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

const drawShip = (ctx, game, toScreen) => {
  const { ship } = game;
  const { x, y } = toScreen(ship);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);

  if (ship.thrusting) {
    const flame = 14 + Math.random() * 12;
    ctx.fillStyle = `rgba(${GOLD}, 0.9)`;
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(-6 - flame, 0);
    ctx.lineTo(-6, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath();
    ctx.moveTo(-6, -2.5);
    ctx.lineTo(-6 - flame * 0.5, 0);
    ctx.lineTo(-6, 2.5);
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowColor = "rgba(139, 124, 246, 0.95)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#eef1ff";
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#7c6cf0";
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-2, -4);
  ctx.lineTo(-2, 4);
  ctx.closePath();
  ctx.fill();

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
