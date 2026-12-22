import { experiences } from "@/data/experiences";

// The character's level: one per internship already finished.
export const internshipsCompleted = experiences.filter(
  (exp) => !exp.incoming
).length;

export const levelLabel = `LV ${String(internshipsCompleted).padStart(2, "0")}`;
