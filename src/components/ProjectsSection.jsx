import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";

const projects = [
  {
    id: 1,
    title: "Market Structure Indicator",
    description:
      "Python library to parse OHLCV and compute SMC signals (FVG, BOS/CHOCH, Order Blocks, Liquidity Sweeps) via an object-oriented API; overlays zones on charts.",
    image: "/projects/project1.png",
    tags: ["Python", "Pandas", "NumPy", "Plotly"],
  },
  {
    id: 2,
    title: "Job Application Tracker",
    description:
      "MERN app to manage and visualize job applications, track progress, deadlines, and recruiter interactions with dashboards built in React + Chart.js; containerized and deployed on AWS EC2 with Docker.",
    image: "/projects/project2.png",
    tags: ["React", "Node.js", "Express"],
  },
  {
    id: 3,
    title: "TrackWise",
    description:
      "Created a chrome extension for URL-based task management with persistent localStorage and a clean, responsive UI.",
    image: "/projects/project3.png",
    tags: ["JavaScript", "HTML", "CSS"],
  },
];

export const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <Reveal>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">
            Featured <span className="text-primary">Projects</span>
          </h2>

          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            These are a few of my recent projects, each solving a different problem.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, i) => (
            <Reveal
              key={project.id}
              delay={i * 150}
              className="group bg-card rounded-xl overflow-hidden border border-border shadow-xs
                         transition-all duration-300 hover:-translate-y-1.5
                         hover:border-primary/40 hover:shadow-[0_8px_30px_rgba(139,92,246,0.18)]"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag) => (
                    <span
                      key={`${project.id}-${tag}`}
                      className="px-2 py-1 text-xs font-medium border rounded-full bg-secondary text-secondary-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h3 className="text-xl font-semibold mb-1">{project.title}</h3>
                <p className="text-muted-foreground text-sm mb-2">
                  {project.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-12">
          <a
            className="cosmic-button w-fit flex items-center mx-auto gap-2 group/btn"
            target="_blank"
            href="https://github.com/k28rim"
            rel="noreferrer"
          >
            Check My Github{" "}
            <ArrowRight
              size={16}
              className="transition-transform duration-300 group-hover/btn:translate-x-1"
            />
          </a>
        </Reveal>
      </div>
    </section>
  );
};
