// src/components/ExperienceSection.jsx
import { useEffect, useRef } from "react";
import { Reveal } from "./Reveal";

export default function ExperienceSection() {
  const listRef = useRef(null);

  // Drives --timeline-progress (0..1) so the glowing beam draws itself
  // down the rail as the timeline scrolls through the viewport.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      listRef.current?.style.setProperty("--timeline-progress", "1");
      return;
    }

    const el = listRef.current;
    if (!el) return;
    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(
        Math.max((window.innerHeight * 0.75 - rect.top) / rect.height, 0),
        1
      );
      el.style.setProperty("--timeline-progress", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const experiences = [
    {
      role: "Software Engineering Intern",
      company: "Roo",
      location: "San Francisco, CA",
      dates: "Fall 2026",
      incoming: true,
      bullets: [],
      stack: [],
    },
    {
      role: "Software Developer Intern",
      company: "UHN",
      location: "Toronto, ON",
      dates: "Jan 2026 – Apr 2026",
      bullets: [
        "Engineered and maintained full-stack web applications on dotCMS using JavaScript, a Java templating engine, and REST APIs, supporting high-traffic research platforms used by 1000+ researchers.",
        "Optimized data fetching and rendering logic and developed SQL queries with DML and aggregation, improving page performance by 20% and supporting API responses across 5000+ content entries."
      ],
      stack: ["JavaScript", "Java", "REST APIs", "SQL", "dotCMS"],
    },
    {
      role: "Software Engineering Intern",
      company: "IDA Pharmacy",
      location: "Thornhill, ON",
      dates: "Jun 2024 – Aug 2024",
      bullets: [
        "Developed a custom dashboard using JavaScript, Node.js, and REST APIs to monitor patient data in real-time, improving internal efficiency for patient management by 20%.",
        "Automated scheduling systems with SMS notifications in Python, eliminating 100% of manual deadline tracking and preventing missed deliveries."
      ],
      stack: ["JavaScript", "Node.js", "Python", "REST APIs", "Excel VBA" ],
    },
    {
      role: "Data Analyst Intern",
      company: "City of Mississauga",
      location: "Mississauga, ON",
      dates: "Sep 2023 – Dec 2023",
      bullets: [
        "Built a Python script for data validation of 10K+ records, removing invalid entries to ensure integrity.",
        "Optimized SQL queries and schemas to speed up data retrieval latencies by 30% across 27 facilities."
      ],
      stack: ["Python", "SQL", "Excel VBA"],
    },
    {
      role: "Electrical Design Engineering Intern",
      company: "Plan Group Inc.",
      location: "Vaughan, ON",
      dates: "Jan 2023 – Apr 2023",
      bullets: [
        "Designed reusable React UI components to improve new-hire workflows, cutting onboarding times by 25%.",
        "Created electrical wiring layouts for an 11-floor hospital, ensuring safe power distribution and code compliance."
      ],
      stack: ["React", "JavaScript"],
    },
  ];

  return (
    <section id="experience" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <Reveal>
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            My <span className="text-primary">Experience</span>
          </h2>
        </Reveal>

        {/* Timeline rail */}
        <ol
          ref={listRef}
          className="relative space-y-8 md:space-y-10
                     before:absolute before:left-5 md:before:left-6 before:top-0 before:bottom-0
                     before:w-px before:bg-border"
        >
          {/* Scroll-linked glowing beam that fills the rail */}
          <span
            aria-hidden="true"
            className="timeline-beam left-5 md:left-6 top-0 bottom-0 w-px
                       bg-linear-to-b from-primary via-sky-400 to-primary
                       shadow-[0_0_12px_2px_rgba(139,92,246,0.6)]"
          />
          {experiences.map((exp, i) => (
            <li key={i} className="relative pl-12 md:pl-16">
              {/* Marker dot */}
              <span
                aria-hidden="true"
                className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-primary
                ring-4 ring-primary/20 shadow animate-pulse-subtle"
              />
              {/* Card */}
              <Reveal delay={i * 100}>
              <article
                className="bg-card rounded-xl border border-border shadow transition-all duration-300
                hover:shadow-lg hover:-translate-y-1 hover:border-primary/40 text-left"
              >
                <header
                  className={
                    "flex flex-wrap items-center justify-between gap-2 px-5 md:px-6 py-4" +
                    (exp.bullets.length || exp.stack.length
                      ? " border-b border-border/60"
                      : "")
                  }
                >
                  <h3 className="font-semibold text-lg leading-tight flex items-center gap-2 flex-wrap">
                    {exp.role} <span className="text-muted-foreground">• {exp.company}</span>
                    {exp.incoming && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-semibold
                                   bg-primary/15 text-primary border border-primary/40
                                   shadow-[0_0_8px_rgba(139,92,246,0.35)] animate-pulse-subtle"
                      >
                        Incoming
                      </span>
                    )}
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    {exp.dates}
                    {exp.location && (
                      <>
                        <span className="mx-1">•</span> {exp.location}
                      </>
                    )}
                  </div>
                </header>

                {(exp.bullets.length > 0 || exp.stack.length > 0) && (
                  <div className="px-5 md:px-6 py-4">
                    {exp.bullets.length > 0 && (
                      <ul className="list-disc list-outside pl-6 space-y-2 leading-relaxed text-muted-foreground text-[15px]">
                        {exp.bullets.map((b, j) => (
                          <li key={j} className="marker:text-muted-foreground">{b}</li>
                        ))}
                      </ul>
                    )}

                    {exp.stack.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-4">
                        {exp.stack.map((t, k) => (
                          <span
                            key={k}
                            className="px-2.5 py-1 rounded-full text-xs font-medium
                                       bg-muted/60 border border-border"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
