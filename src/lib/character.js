import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";

// The character's level: one per internship already finished.
export const internshipsCompleted = experiences.filter(
  (exp) => !exp.incoming
).length;

export const levelLabel = `LV ${String(internshipsCompleted).padStart(2, "0")}`;

// Skill "stats" are counted from the real data rather than hand-picked:
// one point for every role or project that lists the skill.
const countSkillUsage = () => {
  const counts = new Map();
  const skillLists = [
    ...experiences.map((exp) => exp.stack),
    ...projects.map((project) => project.tags),
  ];

  skillLists.forEach((skills) => {
    skills.forEach((skill) => counts.set(skill, (counts.get(skill) ?? 0) + 1));
  });

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .filter((skill) => skill.count > 1)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
};

export const skillStats = countSkillUsage();
