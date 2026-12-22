import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { experiences } from "@/data/experiences";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export default function ExperienceSection() {
  return (
    <section id="experience" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading kicker="Quest Log" title="My Experience" />

        <ol className="space-y-8">
          {experiences.map((exp, i) => {
            const hasDetails = exp.bullets.length > 0 || exp.stack.length > 0;

            return (
              <li key={`${exp.company}-${exp.dates}`}>
                <Reveal delay={i * 100}>
                  <article className="pixel-panel">
                    <header
                      className={cn(
                        "flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-5 md:px-6 py-4",
                        hasDetails && "border-b-2 border-panel-border"
                      )}
                    >
                      <div>
                        {exp.incoming ? (
                          <p className="font-pixel text-[10px] text-accent blink mb-2.5">
                            INCOMING
                          </p>
                        ) : (
                          <p className="font-pixel text-[10px] text-success mb-2.5 flex items-center gap-1.5">
                            <Check size={12} strokeWidth={4} aria-hidden="true" />
                            COMPLETE
                          </p>
                        )}
                        <h3 className="font-semibold text-lg leading-tight">
                          {exp.role}{" "}
                          <span className="text-muted-foreground">
                            • {exp.company}
                          </span>
                        </h3>
                      </div>

                      <div className="text-sm text-muted-foreground sm:text-right">
                        <div>{exp.dates}</div>
                        {exp.location && <div>{exp.location}</div>}
                      </div>
                    </header>

                    {hasDetails && (
                      <div className="px-5 md:px-6 py-5">
                        {exp.bullets.length > 0 && (
                          <ul className="space-y-3 text-muted-foreground text-[15px] leading-relaxed">
                            {exp.bullets.map((bullet) => (
                              <li key={bullet} className="flex gap-3">
                                <span
                                  className="font-pixel text-[10px] text-accent mt-1.5"
                                  aria-hidden="true"
                                >
                                  &gt;
                                </span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {exp.stack.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-5">
                            {exp.stack.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-1 text-xs font-medium bg-muted border border-border"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
