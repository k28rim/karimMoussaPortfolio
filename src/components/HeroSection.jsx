import { ArrowDown } from "lucide-react";
import { Typewriter } from "./Typewriter";
import { PixelAvatar } from "./PixelAvatar";
import { projects } from "@/data/projects";
import { internshipsCompleted, levelLabel } from "@/lib/character";

const CLASS_TITLES = [
  "Full-Stack Developer",
  "ECE @ UWaterloo",
  "Data & Automation Builder",
];

const quickStats = [
  { label: "Internships completed", value: internshipsCompleted },
  { label: "Featured projects", value: projects.length },
];

export const HeroSection = () => {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-28 pb-24"
    >
      <div
        className="container max-w-6xl mx-auto z-10 hero-parallax
                   grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 md:gap-16 items-center"
      >
        {/* Character card */}
        <div className="pixel-panel scanlines p-6 md:p-8 w-fit mx-auto opacity-0 animate-fade-in">
          <p className="font-pixel text-[10px] text-accent text-center mb-5">
            PLAYER 1
          </p>
          <PixelAvatar className="sprite-bob w-32 md:w-52 h-auto mx-auto" />
          <div className="mt-6 flex items-center justify-between gap-8 font-pixel text-[10px]">
            <span>{levelLabel}</span>
            <span className="text-success blink">READY</span>
          </div>
        </div>

        {/* Intro */}
        <div className="space-y-6 text-center md:text-left">
          <p className="font-pixel text-[10px] md:text-xs text-accent opacity-0 animate-fade-in">
            &gt; CHARACTER SELECT
          </p>

          <h1 className="font-extrabold tracking-tight opacity-0 animate-fade-in-delay-1">
            <span className="block text-2xl md:text-3xl font-semibold text-muted-foreground mb-2">
              Hi, I&apos;m
            </span>
            <span className="text-gradient text-5xl md:text-7xl">
              Karim Moussa
            </span>
          </h1>

          <p className="text-xl md:text-2xl min-h-8 opacity-0 animate-fade-in-delay-2">
            <span className="font-pixel text-[10px] text-muted-foreground mr-3 align-middle">
              CLASS
            </span>
            <Typewriter words={CLASS_TITLES} />
          </p>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto md:mx-0 opacity-0 animate-fade-in-delay-3">
            Welcome! I’m an Electrical Engineering student at the University of
            Waterloo with a passion for building software that blends data,
            automation, and design into impactful solutions.
          </p>

          <div className="flex flex-wrap gap-5 justify-center md:justify-start pt-2 opacity-0 animate-fade-in-delay-4">
            <a href="#projects" className="pixel-button">
              View My Work
            </a>
            <a href="#contact" className="pixel-button-ghost">
              Get In Touch
            </a>
          </div>

          <dl className="flex flex-wrap gap-x-10 gap-y-4 justify-center md:justify-start pt-4 opacity-0 animate-fade-in-delay-4">
            {quickStats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-2">
                <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="font-pixel text-xl text-accent">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
      >
        <span className="font-pixel text-[9px] blink">SCROLL</span>
        <ArrowDown className="h-4 w-4 text-primary" aria-hidden="true" />
      </a>
    </section>
  );
};
