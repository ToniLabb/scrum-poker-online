"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const active = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const timeout = window.setTimeout(() => setTheme(active), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    localStorage.setItem("reveal-theme", next);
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
