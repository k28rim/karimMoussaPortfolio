import { ArrowUp } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="relative mt-12 py-8 px-4 bg-card border-t-2 border-panel-border">
      <div className="container mx-auto max-w-6xl flex flex-wrap justify-between items-center gap-4">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} KarimMoussa.co. All rights reserved.
        </p>
        <a
          href="#hero"
          aria-label="Back to top"
          className="p-2 bg-primary/15 border-2 border-primary/40 hover:bg-primary/25 text-primary transition-colors"
        >
          <ArrowUp size={20} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};
