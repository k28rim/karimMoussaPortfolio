import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

// Each kind of project gets its own label colour, like item types in a game.
const TYPE_COLORS = {
  "Python Library": "text-accent",
  "Web App": "text-sky-500",
  "Chrome Extension": "text-success",
};

export const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-6xl">
        <SectionHeading
          kicker="Inventory"
          title="Featured Projects"
          subtitle="These are a few of my recent projects, each solving a different problem."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, i) => (
            <Reveal key={project.id} delay={i * 150} className="h-full">
              <article
                className="pixel-panel group h-full flex flex-col transition-[translate] duration-200
                           hover:-translate-y-1.5"
              >
                <div className="h-48 overflow-hidden border-b-2 border-panel-border">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-3 mb-4 font-pixel text-[9px]">
                    <span className={cn(TYPE_COLORS[project.type])}>
                      {project.type.toUpperCase()}
                    </span>
                    <span className="text-muted-foreground">
                      SLOT {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-auto">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 text-xs font-medium bg-muted border border-border"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 flex justify-center">
          <a
            className="pixel-button group/btn"
            target="_blank"
            href={profile.github}
            rel="noreferrer"
          >
            Check My Github
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover/btn:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
};
