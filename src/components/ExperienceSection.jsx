// src/components/ExperienceSection.jsx
export default function ExperienceSection() {
  const experiences = [
    {
      role: "Software Developer Intern",
      company: "UHN",
      location: "Toronto, ON",
      dates: "Jan 2026 – Apr 2026",
      bullets: [
        "Engineered and maintained full-stack web applications on dotCMS using JavaScript, Java templating, and REST APIs, supporting high-traffic research platforms used by 1000+ researchers.",
        "Optimized data fetching and rendering logic in JavaScript by refactoring API request flow and reducing redundant calls, improving page load efficiency by 20%.",
        "Developed SQL queries using DML operations and aggregation to retrieve and filter structured data, supporting API responses across 5000+ content entries."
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
        <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
          My <span className="text-primary">Experience</span>
        </h2>

        {/* Timeline rail */}
        <ol
          className="relative space-y-8 md:space-y-10
                     before:absolute before:left-5 md:before:left-6 before:top-0 before:bottom-0
                     before:w-px before:bg-border"
        >
          {experiences.map((exp, i) => (
            <li key={i} className="relative pl-12 md:pl-16">
              {/* Marker dot */}
              <span
                aria-hidden="true"
                className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-primary
                ring-4 ring-primary/20 shadow"
              />
              {/* Card */}
              <article
                className="bg-card/85 supports-[backdrop-filter]:bg-card/75 backdrop-blur
                rounded-xl border border-border shadow transition-all
                hover:shadow-md hover:-translate-y-0.5 text-left"
              >
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 md:px-6 py-4">
                  <h3 className="font-semibold text-lg leading-tight">
                    {exp.role} <span className="text-muted-foreground">• {exp.company}</span>
                  </h3>
                  <div className="text-sm text-muted-foreground">
                    {exp.dates} <span className="mx-1">•</span> {exp.location}
                  </div>
                </header>

                <div className="px-5 md:px-6 py-4">
                  <ul className="list-disc list-outside pl-6 space-y-2 leading-relaxed text-muted-foreground text-[15px]">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="marker:text-muted-foreground">{b}</li>
                    ))}
                  </ul>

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
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
