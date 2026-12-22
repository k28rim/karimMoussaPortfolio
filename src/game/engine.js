import { bodies, bodyById, SHIP_START, worldBounds } from "./world";

// Game state and physics for the explorable galaxy. No React and no canvas
// in here: stepGame() advances the simulation and the caller draws it.

const THRUST = 1150; // units/s^2 under manual control
const MAX_SPEED = 640; // units/s under manual control
const DRAG = 1.3; // higher stops the ship sooner after letting go
const ORBIT_DRAG = 5; // drag while coasting inside a planet's dock ring
const ORBIT_MARGIN = 14; // how far inside the ring a coasting ship is held
const AUTOPILOT_SPEED = 1150;
const AUTOPILOT_RESPONSE = 6;
export const TRAIL_LIFETIME = 0.6; // seconds
const DESKTOP_MIN_WIDTH = 768;

const KEY_DIRECTIONS = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};

export const isSteeringKey = (code) => code in KEY_DIRECTIONS;

export const isDesktopView = (view) => view.w >= DESKTOP_MIN_WIDTH;

export const createGame = () => ({
  started: false,
  ship: {
    x: SHIP_START.x,
    y: SHIP_START.y,
    vx: 0,
    vy: 0,
    angle: -0.5,
    thrusting: false,
  },
  cam: { x: 0, y: 0 },
  view: { w: 0, h: 0, dpr: 1 },
  keys: new Set(),
  pointer: { active: false, x: 0, y: 0 },
  autopilot: null, // the body the ship is flying itself to
  activeId: null, // the body the ship is docked at
  visited: new Set(),
  trail: [],
});

// Where the ship parks next to a planet: to its left and a little below,
// clear of the name plate underneath.
const parkingSpot = (body) => {
  const offset = body.radius + 60;
  return { x: body.x - offset * 0.92, y: body.y + offset * 0.3 };
};

// Where the camera wants to look. Before launch it frames the home planet
// beside the intro card; afterwards it follows the ship. While docked it
// frames the ship and planet together, shifted clear of the info panel.
export const cameraTarget = (game) => {
  const { ship, view } = game;
  const desktop = isDesktopView(view);

  if (!game.started) {
    const home = bodies[0];
    return desktop
      ? { x: home.x - view.w * 0.27, y: home.y }
      : { x: home.x, y: home.y + view.h * 0.33 };
  }
  if (!game.activeId) return { x: ship.x, y: ship.y };

  const docked = bodyById(game.activeId);
  const midX = (ship.x + docked.x) / 2;
  const midY = (ship.y + docked.y) / 2;
  return desktop
    ? { x: midX + 190, y: midY }
    : { x: midX, y: midY + view.h * 0.2 };
};

const manualThrust = (game) => {
  const { ship, view, cam, pointer } = game;
  let ax = 0;
  let ay = 0;

  game.keys.forEach((code) => {
    const direction = KEY_DIRECTIONS[code];
    if (direction) {
      ax += direction[0];
      ay += direction[1];
    }
  });

  const keyLength = Math.hypot(ax, ay);
  if (keyLength > 0) {
    return { ax: (ax / keyLength) * THRUST, ay: (ay / keyLength) * THRUST };
  }

  if (pointer.active) {
    // Steer toward wherever the pointer is held, harder the further away.
    const dx = pointer.x - (ship.x - cam.x + view.w / 2);
    const dy = pointer.y - (ship.y - cam.y + view.h / 2);
    const distance = Math.hypot(dx, dy);
    if (distance > 18) {
      const power = Math.min(1, distance / 180) * THRUST;
      return { ax: (dx / distance) * power, ay: (dy / distance) * power };
    }
  }

  return { ax: 0, ay: 0 };
};

const flyAutopilot = (game, dt) => {
  const { ship } = game;
  const target = parkingSpot(game.autopilot);
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 12) {
    // Parked: stop dead so the ship stays inside the dock ring.
    game.autopilot = null;
    ship.vx = 0;
    ship.vy = 0;
    ship.thrusting = false;
    return;
  }

  // Brake early as the ship closes in so it settles instead of overshooting.
  const speed = Math.min(AUTOPILOT_SPEED, distance * 1.8 + 30);
  const blend = 1 - Math.exp(-AUTOPILOT_RESPONSE * dt);
  ship.vx += ((dx / distance) * speed - ship.vx) * blend;
  ship.vy += ((dy / distance) * speed - ship.vy) * blend;
  ship.thrusting = distance > 60;
};

const flyManual = (game, dt) => {
  const { ship } = game;
  const { ax, ay } = game.started ? manualThrust(game) : { ax: 0, ay: 0 };

  ship.vx += ax * dt;
  ship.vy += ay * dt;

  // Letting go near a planet brakes hard, so the ship settles beside it.
  const coasting = ax === 0 && ay === 0;
  const drag = Math.exp(-(coasting && game.activeId ? ORBIT_DRAG : DRAG) * dt);
  ship.vx *= drag;
  ship.vy *= drag;

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.thrusting = ax !== 0 || ay !== 0;
};

const moveShip = (game, dt) => {
  const { ship } = game;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Stop at the edge of the map rather than drifting into empty space.
  if (ship.x < worldBounds.minX || ship.x > worldBounds.maxX) {
    ship.x = Math.min(Math.max(ship.x, worldBounds.minX), worldBounds.maxX);
    ship.vx = 0;
  }
  if (ship.y < worldBounds.minY || ship.y > worldBounds.maxY) {
    ship.y = Math.min(Math.max(ship.y, worldBounds.minY), worldBounds.maxY);
    ship.vy = 0;
  }

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > 12) {
    // Turn the nose toward the direction of travel, the short way round.
    const target = Math.atan2(ship.vy, ship.vx);
    const delta = Math.atan2(
      Math.sin(target - ship.angle),
      Math.cos(target - ship.angle)
    );
    ship.angle += delta * (1 - Math.exp(-10 * dt));
  }

  game.trail.forEach((point) => {
    point.age += dt;
  });
  game.trail = game.trail.filter((point) => point.age < TRAIL_LIFETIME);
  if (speed > 40) {
    game.trail.push({
      x: ship.x - Math.cos(ship.angle) * 10,
      y: ship.y - Math.sin(ship.angle) * 10,
      age: 0,
    });
  }
};

// A docked ship that is only coasting cannot drift out of the dock ring:
// it is held at the ring's inner edge and loses its outward speed. Steering
// (or the autopilot) still leaves freely.
const holdInOrbit = (game) => {
  const { ship } = game;
  if (!game.activeId || game.autopilot || ship.thrusting) return;

  const body = bodyById(game.activeId);
  const limit = body.dock - ORBIT_MARGIN;
  const dx = ship.x - body.x;
  const dy = ship.y - body.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= limit) return;

  const nx = dx / distance;
  const ny = dy / distance;
  ship.x = body.x + nx * limit;
  ship.y = body.y + ny * limit;
  const outward = ship.vx * nx + ship.vy * ny;
  if (outward > 0) {
    ship.vx -= outward * nx;
    ship.vy -= outward * ny;
  }
};

const updateDocking = (game) => {
  if (!game.started) {
    game.activeId = null;
    return;
  }

  let nearest = null;
  let nearestDistance = Infinity;
  bodies.forEach((body) => {
    const distance = Math.hypot(game.ship.x - body.x, game.ship.y - body.y);
    if (distance < body.dock && distance < nearestDistance) {
      nearest = body;
      nearestDistance = distance;
    }
  });

  game.activeId = nearest ? nearest.id : null;
  if (nearest) game.visited.add(nearest.id);
};

const moveCamera = (game, dt) => {
  const target = cameraTarget(game);
  const blend = 1 - Math.exp(-4 * dt);
  game.cam.x += (target.x - game.cam.x) * blend;
  game.cam.y += (target.y - game.cam.y) * blend;
};

export const stepGame = (game, dt) => {
  // Taking the controls cancels the autopilot.
  if (game.autopilot && (game.keys.size > 0 || game.pointer.active)) {
    game.autopilot = null;
  }

  if (game.autopilot) flyAutopilot(game, dt);
  else flyManual(game, dt);

  moveShip(game, dt);
  holdInOrbit(game);
  updateDocking(game);
  moveCamera(game, dt);
};

// Convert a point on screen to a position in the world.
export const screenToWorld = (game, x, y) => ({
  x: x - game.view.w / 2 + game.cam.x,
  y: y - game.view.h / 2 + game.cam.y,
});

// The planet under a click or tap, if any (with a little slack around it).
export const bodyAt = (game, x, y) => {
  const point = screenToWorld(game, x, y);
  return bodies.find(
    (body) =>
      Math.hypot(point.x - body.x, point.y - body.y) < body.radius + 24
  );
};
