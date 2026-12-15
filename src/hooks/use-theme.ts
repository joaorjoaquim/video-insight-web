"use client";
import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeToTheme, type Theme } from "../lib/theme";

const onServer = (): Theme => "light";

export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, onServer);
  // Reads the page, not the render: a tap before hydration settles still switches away from what is on screen.
  const toggleTheme = () => setTheme(getTheme() === "dark" ? "light" : "dark");
  return { theme, toggleTheme };
}
