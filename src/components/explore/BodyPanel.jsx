import {
  ArrowRight,
  Check,
  Download,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { experiences } from "@/data/experiences";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { skillStats } from "@/lib/character";

// What the info card shows for each kind of stop in the galaxy.

const CHIP = "px-2.5 py-1 text-xs font-medium bg-muted border border-border";
const LINK = "text-primary underline underline-offset-4 hover:text-accent";

const AboutPanel = () => (
  <div className="space-y-5">
    <h2 className="text-2xl font-bold leading-tight">{profile.headline}</h2>
    <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>

    <div>
      <p className="font-pixel text-[9px] text-muted-foreground mb-3">
        MOST USED
      </p>
      <div className="flex flex-wrap gap-2">
        {skillStats.map((skill) => (
          <span key={skill.name} className={CHIP}>
            {skill.name}{" "}
            <span className="text-accent font-semibold">x{skill.count}</span>
          </span>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Counts are the roles and projects where I used each skill.
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-x-5 gap-y-4 pt-1">
      <a href={profile.resume} className="pixel-button">
        <Download size={14} aria-hidden="true" />
        Resume
      </a>
      <a href={profile.github} target="_blank" rel="noreferrer" className={LINK}>
        GitHub
      </a>
      <a
        href={profile.linkedin}
        target="_blank"
        rel="noreferrer"
        className={LINK}
      >
        LinkedIn
      </a>
    </div>
  </div>
);

const ExperiencePanel = ({ experience }) => (
  <div className="space-y-5">
    <div>
      {experience.incoming ? (
        <p className="font-pixel text-[9px] text-accent mb-3">INCOMING</p>
      ) : (
        <p className="font-pixel text-[9px] text-success mb-3 flex items-center gap-1.5">
          <Check size={12} strokeWidth={4} aria-hidden="true" />
          COMPLETE
        </p>
      )}
      <h2 className="text-2xl font-bold leading-tight">{experience.role}</h2>
      <p className="text-lg text-muted-foreground mt-1">{experience.company}</p>
      <p className="text-sm text-muted-foreground mt-2">
        {experience.dates}
        {experience.location && <> · {experience.location}</>}
      </p>
    </div>

    {experience.bullets.length > 0 && (
      <ul className="space-y-3 text-[15px] leading-relaxed text-muted-foreground">
        {experience.bullets.map((bullet) => (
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

    {experience.stack.length > 0 && (
      <div className="flex flex-wrap gap-2">
        {experience.stack.map((tech) => (
          <span key={tech} className={CHIP}>
            {tech}
          </span>
        ))}
      </div>
    )}
  </div>
);

const ProjectPanel = ({ project }) => (
  <div className="space-y-4">
    <img
      src={project.image}
      alt={project.title}
      className="w-full h-40 object-cover border-2 border-panel-border"
    />
    <div>
      <p className="font-pixel text-[9px] text-accent mb-3">
        {project.type.toUpperCase()}
      </p>
      <h2 className="text-2xl font-bold leading-tight">{project.title}</h2>
    </div>
    <p className="text-[15px] leading-relaxed text-muted-foreground">
      {project.description}
    </p>
    <div className="flex flex-wrap gap-2">
      {project.tags.map((tag) => (
        <span key={tag} className={CHIP}>
          {tag}
        </span>
      ))}
    </div>
  </div>
);

const ContactRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-4">
    <div className="grid h-11 w-11 place-items-center bg-primary/15 border-2 border-primary/40 shrink-0">
      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
    </div>
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="text-muted-foreground">{children}</div>
    </div>
  </div>
);

const ContactPanel = ({ onOpenClassic }) => (
  <div className="space-y-5">
    <div>
      <h2 className="text-2xl font-bold leading-tight">Get In Touch</h2>
      <p className="text-muted-foreground mt-2">
        Feel free to reach out. I&apos;m always open to discussing new
        opportunities.
      </p>
    </div>

    <div className="space-y-4">
      <ContactRow icon={Mail} label="Email">
        <a href={`mailto:${profile.email}`} className="hover:text-primary">
          {profile.email}
        </a>
      </ContactRow>
      <ContactRow icon={Phone} label="Phone">
        <a href={profile.phone.href} className="hover:text-primary">
          {profile.phone.display}
        </a>
      </ContactRow>
      <ContactRow icon={MapPin} label="Location">
        {profile.location}
      </ContactRow>
      <ContactRow icon={Linkedin} label="LinkedIn">
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noreferrer"
          className="hover:text-primary"
        >
          karimmoussauw
        </a>
      </ContactRow>
    </div>

    <button
      type="button"
      className="pixel-button"
      onClick={() => onOpenClassic("contact")}
    >
      Send a message
      <ArrowRight size={14} aria-hidden="true" />
    </button>
  </div>
);

export const BodyPanel = ({ body, onOpenClassic }) => {
  switch (body.kind) {
    case "about":
      return <AboutPanel />;
    case "experience":
      return <ExperiencePanel experience={experiences[body.index]} />;
    case "project":
      return <ProjectPanel project={projects[body.index]} />;
    case "contact":
      return <ContactPanel onOpenClassic={onOpenClassic} />;
    default:
      return null;
  }
};
