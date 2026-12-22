import { Reveal } from "./Reveal";

// Section title with a small game-menu label above it,
// e.g. "> QUEST LOG" over "Experience".
export const SectionHeading = ({ kicker, title, subtitle }) => (
  <Reveal className="mb-12">
    <p className="font-pixel text-[10px] md:text-xs text-accent uppercase mb-4">
      &gt; {kicker}
    </p>
    <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
      {title}
    </h2>
    {subtitle && (
      <p className="text-muted-foreground mt-4 max-w-2xl">{subtitle}</p>
    )}
  </Reveal>
);
