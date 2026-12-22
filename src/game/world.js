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

const bandsFor = (seed) => [
  { offset: -0.45 + (seed % 3) * 0.06, height: 0.1 },
  { offset: 0.05 + (seed % 2) * 0.1, height: 0.16 },
  { offset: 0.55 - (seed % 3) * 0.05, height: 0.09 },
];

const withDock = (body) => ({ ...body, dock: body.radius + DOCK_MARGIN });

const aboutBody = withDock({
  id: "about",
  kind: "about",
  label: "ABOUT",
  name: profile.name,
  x: 0,
  y: 0,
  radius: 105,
  hue: 250,
  ring: true,
  moons: 2,
  bands: bandsFor(1),
});

// Most recent role sits closest to the home planet; older roles spiral out.
const experienceBodies = experiences.map((exp, i) =>
  withDock({
    id: `experience-${i}`,
    kind: "experience",
    index: i,
    label: exp.incoming ? "INCOMING" : "EXPERIENCE",
    name: exp.company,
    ...polar(950 + i * 380, -20 + i * 22),
    radius: 70,
    hue: EXPERIENCE_HUES[i % EXPERIENCE_HUES.length],
    ring: i === 0,
    moons: i % 2,
    bands: bandsFor(i),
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
    hue: PROJECT_HUES[i % PROJECT_HUES.length],
    ring: false,
    moons: (i + 1) % 2,
    bands: bandsFor(i + 2),
  })
);

const contactBody = withDock({
  id: "contact",
  kind: "contact",
  label: "CONTACT",
  name: "Get In Touch",
  ...polar(820, 270),
  radius: 50,
  hue: 0,
  ring: false,
  moons: 0,
  bands: [],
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
