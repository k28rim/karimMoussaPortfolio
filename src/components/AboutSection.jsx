import { Briefcase, Code, Download, User } from "lucide-react";
import { profile } from "@/data/profile";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const highlightIcons = {
  "full-stack": Code,
  data: User,
  dashboards: Briefcase,
};

export const AboutSection = () => {
  return (
    <section id="about" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading kicker="Character Sheet" title="About Me" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <Reveal className="space-y-6">
            <h3 className="text-2xl font-semibold">{profile.headline}</h3>

            <p className="text-muted-foreground leading-relaxed">
              {profile.bio}
            </p>

            <div className="flex flex-wrap gap-5 pt-4">
              <a href="#contact" className="pixel-button">
                Get In Touch
              </a>
              <a href={profile.resume} className="pixel-button-ghost">
                <Download size={14} aria-hidden="true" />
                Download Resume
              </a>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6">
            {profile.highlights.map((item, i) => {
              const Icon = highlightIcons[item.id];
              return (
                <Reveal key={item.id} delay={i * 150}>
                  <div className="pixel-panel p-6">
                    <div className="flex items-start gap-4">
                      <div className="grid h-11 w-11 shrink-0 place-items-center bg-primary/15 border-2 border-primary/40">
                        <Icon
                          className="h-5 w-5 text-primary"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg">{item.title}</h4>
                        <p className="text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
