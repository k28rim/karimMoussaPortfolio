// src/pages/Home.jsx
import { Navbar } from "@/components/Navbar";
import { StarBackground } from "@/components/StarBackground";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import ExperienceSection from "@/components/ExperienceSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";

export default function Home() {
  return (
    <main className="relative">
      <StarBackground />
      <Navbar />

      <HeroSection />
      <AboutSection />
      <ExperienceSection />   {/* replaces the old Skills section */}
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}
