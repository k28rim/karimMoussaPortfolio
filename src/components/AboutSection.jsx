import { Briefcase, Code, Download, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { skillStats } from "@/lib/character";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const perks = [
  {
    icon: Code,
    title: "Full-Stack & APIs",
    description:
      "Creating responsive websites and web applications with modern frameworks.",
  },
  {
    icon: User,
    title: "Data & Automation",
    description:
      "Python, Pandas, and SQL for ETL, reports, and small bots that save time.",
  },
  {
    icon: Briefcase,
    title: "Dashboards & UX",
    description: "Dashboards that turn raw data into clear decisions.",
  },
];

const maxSkillCount = Math.max(...skillStats.map((skill) => skill.count), 1);

export const AboutSection = () => {
  return (
    <section id="about" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-6xl">
        <SectionHeading kicker="Character Sheet" title="About Me" />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Bio */}
          <Reveal className="lg:col-span-3">
            <div className="pixel-panel p-6 md:p-8 space-y-5">
              <p className="font-pixel text-[10px] text-muted-foreground">BIO</p>
              <h3 className="text-2xl font-semibold">
                Waterloo ECE Student & Full-Stack Developer
              </h3>

              <p className="text-muted-foreground leading-relaxed">
                I build full-stack apps with React + Tailwind on the front and
                Node.js/Express or Python on the back, working with
                PostgreSQL/MySQL and MongoDB, integrating REST APIs, and
                shipping with Docker to AWS using Git/GitHub.
              </p>

              <div className="flex flex-wrap gap-5 pt-3">
                <a href="#contact" className="pixel-button">
                  Get In Touch
                </a>
                <a
                  href="Karim_Moussa_Resume_External.pdf"
                  className="pixel-button-ghost"
                >
                  <Download size={14} aria-hidden="true" />
                  Download Resume
                </a>
              </div>
            </div>
          </Reveal>

          {/* Stats */}
          <Reveal delay={150} className="lg:col-span-2">
            <div className="pixel-panel p-6 md:p-8">
              <p className="font-pixel text-[10px] text-muted-foreground mb-6">
                STATS
              </p>

              <ul className="space-y-4">
                {skillStats.map((skill) => (
                  <li key={skill.name}>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="font-pixel text-[10px] text-accent">
                        x{skill.count}
                      </span>
                    </div>
                    <div className="flex gap-1" aria-hidden="true">
                      {Array.from({ length: maxSkillCount }, (_, i) => (
                        <span
                          key={i}
                          className={cn(
                            "h-3 flex-1",
                            i < skill.count ? "bg-accent" : "bg-muted"
                          )}
                        />
                      ))}
                    </div>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-muted-foreground mt-6">
                Each block is one role or project where I used the skill.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Perks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
          {perks.map((perk, i) => (
            <Reveal key={perk.title} delay={i * 150} className="h-full">
              <div className="pixel-panel p-6 h-full">
                <div className="grid h-11 w-11 place-items-center bg-primary/15 border-2 border-primary/40 mb-4">
                  <perk.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </div>
                <p className="font-pixel text-[9px] text-accent mb-2">PERK</p>
                <h4 className="font-semibold text-lg mb-1">{perk.title}</h4>
                <p className="text-muted-foreground text-sm">
                  {perk.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
