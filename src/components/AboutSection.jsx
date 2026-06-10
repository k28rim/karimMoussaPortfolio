import { Briefcase, Code, User } from "lucide-react";
import { Reveal } from "./Reveal";

const highlights = [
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

export const AboutSection = () => {
  return (
    <section id="about" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <Reveal>
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            About <span className="text-primary"> Me</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <Reveal className="space-y-6">
            <h3 className="text-2xl font-semibold">
              Waterloo ECE Student & Full-Stack Developer
            </h3>

            <p className="text-muted-foreground">
              I build full-stack apps with React + Tailwind on the front and Node.js/Express or Python on the back,
              working with PostgreSQL/MySQL and MongoDB, integrating REST APIs, and shipping with Docker to AWS using Git/GitHub.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
              <a href="#contact" className="cosmic-button">
                Get In Touch
              </a>

              <a
                href="Karim_Moussa_Resume_External.pdf"
                className="px-6 py-2 rounded-full border border-primary text-primary hover:bg-primary/10 transition-colors duration-300"
              >
                Download Resume
              </a>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6">
            {highlights.map((item, i) => (
              <Reveal key={item.title} delay={i * 150}>
                <div className="gradient-border p-6 card-hover">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-full bg-primary/10">
                      <item.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold text-lg">{item.title}</h4>
                      <p className="text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
