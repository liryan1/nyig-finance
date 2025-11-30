"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import { useMounted } from "@/hooks/use-mounted";

const STORAGE_KEY = "tengen-theme";

export function ThemeToggle() {
  const mounted = useMounted();
  const [isDarkMode, setIsDarkMode] = useState(
    typeof window !== "undefined"
      ? window.localStorage.getItem(STORAGE_KEY) === "dark"
      : false,
  );

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, isDarkMode ? "dark" : "light");
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  if (!mounted) return;

  return (
    <Button
      className="aspect-square"
      size="sm"
      variant="outline"
      onClick={() => setIsDarkMode(!isDarkMode)}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDarkMode ? (
        <SunIcon className="h-5 w-5" />
      ) : (
        <MoonIcon className="h-5 w-5" fill="black" />
      )}
    </Button>
  );
}
