// src/pages/Home.jsx
import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { StarField } from "@/components/StarField";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import ExperienceSection from "@/components/ExperienceSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { ScrollFX } from "@/components/ScrollFX";
import { Achievements } from "@/components/Achievements";
import { SpaceExplorer } from "@/components/explore/SpaceExplorer";

const MODE_EXPLORE = "explore";
const MODE_CLASSIC = "classic";

// The site opens in the explorable galaxy. It falls back to the classic
// scrolling page for a link to a section (e.g. /#projects) and for visitors
// who have asked their system to reduce motion.
const initialMode = () => {
  const linkedToSection = window.location.hash.length > 1;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  return linkedToSection || reducedMotion ? MODE_CLASSIC : MODE_EXPLORE;
};

export default function Home() {
  const [mode, setMode] = useState(initialMode);
  // Section to scroll to once the classic page has rendered.
  const pendingSection = useRef(window.location.hash.slice(1) || null);

  useEffect(() => {
    if (mode !== MODE_CLASSIC) return;
    const section = pendingSection.current;
    pendingSection.current = null;
    if (section) {
      // Jump rather than smooth-scroll, so passing sections stay unvisited.
      document
        .getElementById(section)
        ?.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [mode]);

  const openClassic = (sectionId) => {
    pendingSection.current = sectionId ?? null;
    setMode(MODE_CLASSIC);
  };

  if (mode === MODE_EXPLORE) {
    return <SpaceExplorer onOpenClassic={openClassic} />;
  }

  return (
    <main className="relative">
      <ScrollFX />
      <StarField />
      <Navbar onExplore={() => setMode(MODE_EXPLORE)} />

      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <ProjectsSection />
      <ContactSection />
      <Footer />

      <Achievements />
    </main>
  );
}
