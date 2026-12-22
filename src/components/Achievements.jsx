import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const ACHIEVEMENTS = [
  { id: "about", title: "Character Sheet Opened" },
  { id: "experience", title: "Quest Log Discovered" },
  { id: "projects", title: "Inventory Unlocked" },
  { id: "contact", title: "Party Invite Available" },
];

const VISIBLE_MS = 3500;

/**
 * Shows an "achievement unlocked" popup the first time each section
 * scrolls into view. Each achievement fires once per page load.
 */
export const Achievements = () => {
  const [achievement, setAchievement] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const unlocked = new Set();
    let hideTimer;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (!entry.isIntersecting || unlocked.has(id)) return;

          unlocked.add(id);
          const match = ACHIEVEMENTS.find((item) => item.id === id);
          setAchievement({ title: match.title, count: unlocked.size });
          setVisible(true);
          clearTimeout(hideTimer);
          hideTimer = setTimeout(() => setVisible(false), VISIBLE_MS);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    ACHIEVEMENTS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => {
      observer.disconnect();
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] pixel-panel px-4 py-3",
        "flex items-center gap-3 transition-all duration-300 pointer-events-none",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
    >
      {achievement && (
        <>
          <Trophy className="h-6 w-6 text-accent shrink-0" aria-hidden="true" />
          <div>
            <p className="font-pixel text-[9px] text-accent uppercase mb-1.5">
              Achievement unlocked {achievement.count}/{ACHIEVEMENTS.length}
            </p>
            <p className="text-sm font-semibold">{achievement.title}</p>
          </div>
        </>
      )}
    </div>
  );
};
