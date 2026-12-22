import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";

// The galaxy map. Every part of the portfolio is a "body" the ship can dock
// at. Positions are generated from the data, so adding a role or a project
// adds a planet to its spiral arm without touching the layout.

// How far outside a planet's surface the ship still counts as docked.
const DOCK_MARGIN = 150;
const WORLD_PADDING = 500;

const EXPERIENCE_HUES = [43, 199, 158, 330, 24];
const PROJECT_HUES = [265, 187, 50];

const polar = (distance, degrees) => {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: Math.round(distance * Math.cos(radians)),
    y: Math.round(distance * Math.sin(radians)),
  };
};

const withDock = (body) => ({ ...body, dock: body.radius + DOCK_MARGIN });

const aboutBody = withDock({
  id: "about",
  kind: "about",
  label: "ABOUT",
  name: profile.name,
  x: 0,
  y: 0,
  radius: 105,
  // The home planet is an Earth-like world with the galaxy's only moon;
  // the rest are gas giants (experience), rocky worlds (projects) and a
  // black hole (contact).
  surface: "terran",
  hue: 212,
  seed: 7,
  ring: false,
  moons: 1,
});

// Hand-placed spots for the experience arm: it swings out to the right of
// the home planet and then curls back in underneath, so the oldest roles
// are not stranded far from everything else. Extra roles carry on the curl.
const EXPERIENCE_SPOTS = [
  { x: 746, y: -466 },
  { x: 1454, y: -399 },
  { x: 1604, y: 341 },
  { x: 1340, y: 1197 },
  { x: 717, y: 1479 },
];

const experienceSpot = (i) =>
  EXPERIENCE_SPOTS[i] ??
  polar(
    1650 + (i - EXPERIENCE_SPOTS.length + 1) * 420,
    64 + (i - EXPERIENCE_SPOTS.length + 1) * 24
  );

// Most recent role sits closest to the home planet; older roles follow on.
const experienceBodies = experiences.map((exp, i) =>
  withDock({
    id: `experience-${i}`,
    kind: "experience",
    index: i,
    label: exp.incoming ? "INCOMING" : "EXPERIENCE",
    name: exp.company,
    ...experienceSpot(i),
    radius: 70,
    surface: "gas",
    hue: EXPERIENCE_HUES[i % EXPERIENCE_HUES.length],
    seed: 100 + i * 13,
    ring: i === 0,
    moons: 0,
  })
);

const projectBodies = projects.map((project, i) =>
  withDock({
    id: `project-${i}`,
    kind: "project",
    index: i,
    label: "PROJECT",
    name: project.title,
    ...polar(950 + i * 420, 160 + i * 24),
    radius: 64,
    surface: "rocky",
    hue: PROJECT_HUES[i % PROJECT_HUES.length],
    seed: 300 + i * 13,
    ring: false,
    moons: 0,
  })
);

const contactBody = withDock({
  id: "contact",
  kind: "contact",
  label: "CONTACT",
  name: "Get In Touch",
  ...polar(820, 270),
  radius: 50,
  hue: 28,
  ring: false,
  moons: 0,
});

// Also the order of the guided tour ("Next stop").
export const bodies = [
  aboutBody,
  ...experienceBodies,
  ...projectBodies,
  contactBody,
];

export const bodyById = (id) => bodies.find((body) => body.id === id);

const chain = (list) =>
  list.slice(1).map((body, i) => [list[i], body]);

// Faint dashed lanes drawn between planets to suggest where to fly next.
export const routes = [
  ...chain([aboutBody, ...experienceBodies]),
  ...chain([aboutBody, ...projectBodies]),
  [aboutBody, contactBody],
];

export const worldBounds = {
  minX: Math.min(...bodies.map((body) => body.x)) - WORLD_PADDING,
  maxX: Math.max(...bodies.map((body) => body.x)) + WORLD_PADDING,
  minY: Math.min(...bodies.map((body) => body.y)) - WORLD_PADDING,
  maxY: Math.max(...bodies.map((body) => body.y)) + WORLD_PADDING,
};

// Just outside the home planet's dock ring, so nothing opens before launch.
export const SHIP_START = { x: -300, y: 250 };

export const destinations = [
  { label: "About", bodyId: "about", kind: "about" },
  { label: "Experience", bodyId: "experience-0", kind: "experience" },
  { label: "Projects", bodyId: "project-0", kind: "project" },
  { label: "Contact", bodyId: "contact", kind: "contact" },
];
