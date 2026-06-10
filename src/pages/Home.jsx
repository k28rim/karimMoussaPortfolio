// src/pages/Home.jsx
import { Navbar } from "@/components/Navbar";
import { StarField } from "@/components/StarField";
import { StarTrail } from "@/components/StarTrail";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import ExperienceSection from "@/components/ExperienceSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { ScrollFX } from "@/components/ScrollFX";

export default function Home() {
  return (
    <main className="relative">
      <ScrollFX />
      <StarField />
      <StarTrail />
      <Navbar />

      <HeroSection />
      <AboutSection />
      <ExperienceSection />   {/* replaces the old Skills section */}
      <ProjectsSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
