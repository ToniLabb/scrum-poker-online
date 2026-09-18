"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";

type Theme = "dark" | "light";

function persistTheme(theme: Theme) {
  localStorage.setItem("reveal-theme", theme);
  document.cookie = `scrum-poker-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
}

export function ThemeToggle() {
  const locale = useLocale();
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("reveal-theme");
    const serverTheme = document.documentElement.dataset.theme;
    const active: Theme =
      saved === "light" || saved === "dark"
        ? saved
        : serverTheme === "light" || serverTheme === "dark"
          ? serverTheme
          : window.matchMedia("(prefers-color-scheme: light)").matches
            ? "light"
            : "dark";
    document.documentElement.dataset.theme = active;
    document.documentElement.style.colorScheme = active;
    persistTheme(active);
    const timeout = window.setTimeout(() => setTheme(active), 0);
    return () => window.clearTimeout(timeout);
  }, [locale]);

  function toggleTheme() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    persistTheme(next);
    setTheme(next);
  }

  return (
    <Button
      aria-label={theme === "light" ? "Activar tema oscuro" : "Activar tema claro"}
      className="rounded-full"
      onClick={toggleTheme}
      size="icon"
      type="button"
      variant="secondary"
    >
      {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </Button>
  );
}
