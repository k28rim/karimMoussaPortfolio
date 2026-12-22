import { ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { profile } from "@/data/profile";
import {
  bodyAt,
  cameraTarget,
  createGame,
  isSteeringKey,
  stepGame,
} from "@/game/engine";
import { renderGame } from "@/game/render";
import { bodies, bodyById, destinations } from "@/game/world";
import { BodyPanel } from "./BodyPanel";
import { ScrollArea } from "./ScrollArea";

const MAX_PIXEL_RATIO = 2;
const MAX_FRAME_SECONDS = 0.05;

const HUD_BUTTON =
  "font-pixel text-[8px] sm:text-[9px] uppercase px-2 sm:px-3 py-2.5 border-2 bg-card/85 transition-colors";

/**
 * The explorable galaxy: fly a ship between planets, each one a part of the
 * portfolio. The canvas draws the world; React draws the HUD and the info
 * card for whichever planet the ship is docked at.
 */
export const SpaceExplorer = ({ onOpenClassic }) => {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  if (!gameRef.current) gameRef.current = createGame();

  const [started, setStarted] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [visitedCount, setVisitedCount] = useState(0);
  const [dismissedId, setDismissedId] = useState(null);

  // The galaxy fills the screen, so the page behind it must not scroll or
  // rubber-band when a swipe reaches the end of an info card.
  useEffect(() => {
    const { style } = document.documentElement;
    const previous = {
      overflow: style.overflow,
      overscrollBehavior: style.overscrollBehavior,
    };
    style.overflow = "hidden";
    style.overscrollBehavior = "none";
    return () => {
      style.overflow = previous.overflow;
      style.overscrollBehavior = previous.overscrollBehavior;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const game = gameRef.current;
    let cameraPlaced = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      game.view = { w, h, dpr };
      if (!cameraPlaced) {
        Object.assign(game.cam, cameraTarget(game));
        cameraPlaced = true;
      }
    };

    const onKeyDown = (event) => {
      const modified = event.metaKey || event.ctrlKey || event.altKey;
      if (!game.started || modified || !isSteeringKey(event.code)) return;
      event.preventDefault();
      game.keys.add(event.code);
    };
    const onKeyUp = (event) => game.keys.delete(event.code);
    const releaseControls = () => {
      game.keys.clear();
      game.pointer.active = false;
    };

    let frameId;
    let lastTime = performance.now();
    let shownActiveId = null;
    let shownVisited = 0;

    const frame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, MAX_FRAME_SECONDS);
      lastTime = now;
      stepGame(game, dt);
      renderGame(ctx, game, now / 1000);

      // Only touch React state when something the UI shows has changed.
      if (game.activeId !== shownActiveId) {
        shownActiveId = game.activeId;
        setActiveId(shownActiveId);
        if (!shownActiveId) setDismissedId(null);
      }
      if (game.visited.size !== shownVisited) {
        shownVisited = game.visited.size;
        setVisitedCount(shownVisited);
      }
      frameId = requestAnimationFrame(frame);
    };

    resize();
    frameId = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseControls);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", releaseControls);
    };
  }, []);

  const launch = () => {
    gameRef.current.started = true;
    setStarted(true);
  };

  const flyTo = (bodyId) => {
    launch();
    gameRef.current.autopilot = bodyById(bodyId);
    setDismissedId(null);
  };

  const handlePointerDown = (event) => {
    const game = gameRef.current;
    if (!game.started) return;

    // Clicking a planet flies there; anywhere else steers toward the pointer.
    const target = bodyAt(game, event.clientX, event.clientY);
    if (target) {
      game.autopilot = target;
      setDismissedId(null);
      return;
    }
    game.autopilot = null;
    game.pointer.active = true;
    game.pointer.x = event.clientX;
    game.pointer.y = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const { pointer } = gameRef.current;
    if (!pointer.active) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  };

  const handlePointerUp = () => {
    gameRef.current.pointer.active = false;
  };

  const activeBody =
    activeId && activeId !== dismissedId ? bodyById(activeId) : null;
  const nextBody = activeBody
    ? bodies[(bodies.indexOf(activeBody) + 1) % bodies.length]
    : null;
  const allVisited = visitedCount === bodies.length;

  return (
    <div className="dark fixed inset-0 overflow-hidden bg-background text-foreground select-none">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="A map of space with a planet for each part of Karim Moussa's portfolio"
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* HUD */}
      <header className="absolute top-0 inset-x-0 z-20 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 md:px-6 py-4 pointer-events-none">
        <p className="font-pixel text-xs">{profile.name.toUpperCase()}</p>

        {started && (
          <nav
            aria-label="Destinations"
            className="order-3 w-full md:order-none md:w-auto flex justify-center gap-1.5 sm:gap-2 pointer-events-auto"
          >
            {destinations.map((destination) => (
              <button
                key={destination.bodyId}
                type="button"
                onClick={() => flyTo(destination.bodyId)}
                className={cn(
                  HUD_BUTTON,
                  activeBody?.kind === destination.kind
                    ? "border-accent text-accent"
                    : "border-panel-border hover:border-accent hover:text-accent"
                )}
              >
                {destination.label}
              </button>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-4 pointer-events-auto">
          {started && (
            <p
              className={cn(
                "hidden sm:block font-pixel text-[9px]",
                allVisited ? "text-success" : "text-muted-foreground"
              )}
            >
              {allVisited
                ? "ALL DISCOVERED"
                : `DISCOVERED ${visitedCount}/${bodies.length}`}
            </p>
          )}
          <button
            type="button"
            onClick={() => onOpenClassic()}
            className={cn(
              HUD_BUTTON,
              "border-panel-border hover:border-accent hover:text-accent"
            )}
          >
            Classic view
          </button>
        </div>
      </header>

      {/* Intro card, shown until launch */}
      {!started && (
        <div className="absolute inset-0 z-10 flex items-end md:items-center px-4 pb-6 md:px-16 pointer-events-none">
          <div className="pixel-panel pointer-events-auto w-full max-w-xl xl:max-w-3xl 2xl:max-w-4xl max-h-full overflow-y-auto p-6 md:p-10 xl:p-12 space-y-5 xl:space-y-6 opacity-0 animate-fade-in">
            <p className="font-pixel text-[10px] md:text-xs xl:text-sm text-accent">
              &gt; MISSION BRIEFING
            </p>

            <h1 className="font-extrabold tracking-tight">
              <span className="block text-xl md:text-2xl xl:text-3xl font-semibold text-muted-foreground mb-1 xl:mb-2">
                Hi, I&apos;m
              </span>
              <span className="text-gradient text-4xl md:text-6xl xl:text-7xl 2xl:text-8xl">
                {profile.name}
              </span>
            </h1>

            <p className="font-semibold xl:text-xl text-primary">
              {profile.titles.join(" · ")}
            </p>

            <p className="text-muted-foreground xl:text-xl 2xl:text-[1.375rem] leading-relaxed">
              {profile.intro}
            </p>

            <div className="flex flex-wrap gap-5 pt-1">
              <button
                type="button"
                onClick={launch}
                className="pixel-button xl:text-sm xl:px-8 xl:py-5"
              >
                Launch
              </button>
              <button
                type="button"
                onClick={() => onOpenClassic()}
                className="pixel-button-ghost xl:text-sm xl:px-8 xl:py-5"
              >
                Classic view
              </button>
            </div>

            <p className="text-xs xl:text-sm text-muted-foreground leading-relaxed">
              Every planet is a part of my story. Fly with WASD or the arrow
              keys, hold the mouse or your finger where you want to go, or
              click a planet to travel there.
            </p>
          </div>
        </div>
      )}

      {/* Controls reminder until the first planet is reached */}
      {started && visitedCount === 0 && (
        <p className="absolute bottom-6 inset-x-0 z-10 px-4 text-center font-pixel text-[9px] leading-relaxed text-muted-foreground blink pointer-events-none">
          WASD / ARROWS OR HOLD TO FLY - CLICK A PLANET TO TRAVEL
        </p>
      )}

      {/* Info card for the planet the ship is docked at */}
      {activeBody && (
        <aside
          key={activeBody.id}
          aria-label={activeBody.name}
          className="absolute z-20 left-3 right-3 bottom-3 max-h-[55dvh]
                     md:left-auto md:right-6 md:top-24 md:bottom-auto md:w-[420px] md:max-h-[calc(100dvh-7.5rem)]
                     pixel-panel flex flex-col select-text opacity-0 animate-fade-in"
        >
          <div className="flex items-center justify-between gap-4 px-5 py-3 border-b-2 border-panel-border">
            <p className="font-pixel text-[9px] text-accent">
              &gt; {activeBody.label}
            </p>
            <button
              type="button"
              onClick={() => setDismissedId(activeBody.id)}
              aria-label="Close"
              className="p-1 text-muted-foreground hover:text-foreground"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <ScrollArea className="p-5 overflow-y-auto">
            <BodyPanel body={activeBody} onOpenClassic={onOpenClassic} />
          </ScrollArea>

          <div className="px-5 py-3 border-t-2 border-panel-border">
            <button
              type="button"
              onClick={() => flyTo(nextBody.id)}
              className="w-full flex items-center justify-between gap-3 font-pixel text-[9px] uppercase text-muted-foreground hover:text-accent transition-colors"
            >
              <span className="truncate">Next stop: {nextBody.name}</span>
              <ArrowRight size={14} className="shrink-0" aria-hidden="true" />
            </button>
          </div>
        </aside>
      )}
    </div>
  );
};
