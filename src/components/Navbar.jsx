import { cn } from "@/lib/utils";
import { levelLabel } from "@/lib/character";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

const HOME_HREF = "#hero";

const navItems = [
  { name: "Home", href: HOME_HREF },
  { name: "About", href: "#about" },
  { name: "Experience", href: "#experience" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

// "Home" scrolls to the top and drops the #section from the address bar,
// rather than leaving the page at /#hero.
const goHome = (event) => {
  event.preventDefault();
  window.history.replaceState(null, "", window.location.pathname);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const isHome = (item) => item.href === HOME_HREF;

export const Navbar = ({ onExplore }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // Whole percents only, so scrolling re-renders the bar at most 100 times.
      setProgress(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector(item.href))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 w-full z-50 bg-background/95 border-b-2 border-panel-border transition-all duration-300",
        isScrolled ? "py-3" : "py-5"
      )}
    >
      <div className="container flex items-center justify-between gap-6">
        <a
          className="flex items-center gap-3 font-pixel"
          href="/"
          onClick={goHome}
        >
          <span className="text-xs text-foreground">KARIM</span>
          <span className="hidden sm:inline-block px-2 py-1.5 text-[9px] text-accent border-2 border-accent">
            {levelLabel}
          </span>
        </a>

        {/* desktop nav */}
        <div className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeSection === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={isHome(item) ? "/" : item.href}
                onClick={isHome(item) ? goHome : undefined}
                className={cn(
                  "font-pixel text-[10px] uppercase transition-colors duration-200",
                  isActive
                    ? "text-accent"
                    : "text-foreground/70 hover:text-primary"
                )}
              >
                <span
                  className={cn("mr-1.5", !isActive && "invisible")}
                  aria-hidden="true"
                >
                  &gt;
                </span>
                {item.name}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          {/* XP bar: fills as you scroll through the page */}
          <div
            className="hidden lg:flex items-center gap-2 font-pixel text-[9px]"
            aria-hidden="true"
          >
            <span className="text-accent">XP</span>
            <div className="w-28 h-3 border-2 border-panel-border bg-muted">
              <div
                className="h-full bg-accent"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-9 text-right text-muted-foreground">
              {progress}%
            </span>
          </div>

          <button
            type="button"
            onClick={onExplore}
            className="font-pixel text-[9px] uppercase px-3 py-2.5 border-2 border-accent text-accent
                       hover:bg-accent hover:text-background transition-colors"
          >
            Explore
          </button>

          <ThemeToggle />

          {/* mobile nav */}
          <button
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-foreground z-50"
            aria-label={isMenuOpen ? "Close Menu" : "Open Menu"}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div
          className={cn(
            "fixed inset-0 bg-background/95 z-40 flex flex-col items-center justify-center",
            "transition-all duration-300 md:hidden",
            isMenuOpen
              ? "opacity-100 pointer-events-auto backdrop-blur-md"
              : "opacity-0 pointer-events-none"
          )}
        >
          <div className="flex flex-col items-center space-y-9 font-pixel text-sm uppercase">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={isHome(item) ? "/" : item.href}
                className="text-foreground/80 hover:text-accent transition-colors duration-300"
                onClick={(event) => {
                  if (isHome(item)) goHome(event);
                  setIsMenuOpen(false);
                }}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* thin XP bar along the bottom edge, for screens without the full one */}
      <div
        aria-hidden="true"
        className="lg:hidden absolute -bottom-0.5 left-0 h-0.5 bg-accent"
        style={{ width: `${progress}%` }}
      />
    </nav>
  );
};
