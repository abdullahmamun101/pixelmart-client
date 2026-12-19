"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button type="button" variant="ghost" size="icon" className={`relative ${className ?? ""}`} aria-label="Toggle light and dark mode" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <Sun className="size-[1.15rem] scale-0 -rotate-90 transition-all duration-300 dark:scale-100 dark:rotate-0" />
      <Moon className="absolute size-[1.15rem] scale-100 rotate-0 transition-all duration-300 dark:scale-0 dark:rotate-90" />
    </Button>
  );
}
