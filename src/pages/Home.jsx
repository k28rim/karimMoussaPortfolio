// src/pages/Home.jsx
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

export default function Home() {
  return (
    <main className="relative">
      <ScrollFX />
      <StarField />
      <Navbar />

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
