"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function readTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  window.dispatchEvent(new Event("theme-change"));
}

function switchThemeWithTransition(
  nextTheme: Theme,
  originX: number,
  originY: number
) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const doc = document as ViewTransitionDocument;

  if (reducedMotion || typeof doc.startViewTransition !== "function") {
    if (!reducedMotion) {
      document.documentElement.classList.add("theme-transition");
      window.setTimeout(() => {
        document.documentElement.classList.remove("theme-transition");
      }, 420);
    }
    applyTheme(nextTheme);
    return;
  }

  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );

  const transition = doc.startViewTransition(() => {
    applyTheme(nextTheme);
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${originX}px ${originY}px)`,
            `circle(${maxRadius}px at ${originX}px ${originY}px)`,
          ],
        },
        {
          duration: 500,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {
      // Abaikan jika transisi dibatalkan oleh klik beruntun
    });
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readTheme();
    setTheme(initial);
    setMounted(true);

    // Preload wallpaper tema lawan supaya transisi pertama mulus tanpa kedip
    const preload = new Image();
    preload.src =
      initial === "dark" ? "/bg-glass-light.jpg" : "/bg-glass-dark.jpg";

    const sync = () => setTheme(readTheme());
    window.addEventListener("theme-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("theme-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const isDark = mounted && theme === "dark";

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    switchThemeWithTransition(isDark ? "light" : "dark", x, y);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap"}
      className={`inline-flex items-center justify-center h-8 w-8 rounded-lg glass-subtle text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.1] active:scale-90 transition ${className}`}
    >
      {isDark ? (
        <Sun key="sun" className="h-4 w-4 anim-icon" />
      ) : (
        <Moon key="moon" className="h-4 w-4 anim-icon" />
      )}
    </button>
  );
}
