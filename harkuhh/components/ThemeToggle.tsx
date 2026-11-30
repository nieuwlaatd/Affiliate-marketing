"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

// Bron van waarheid is de .dark-klasse op <html> (gezet door public/theme.js voor de eerste paint).
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    const root = document.documentElement;
    // Transitions uit voor de wissel, zodat elke kleur in hetzelfde frame landt.
    root.classList.add("theme-changing");
    root.classList.toggle("dark", next);
    void window.getComputedStyle(document.body).color;
    setTimeout(() => root.classList.remove("theme-changing"), 1);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="press tap-target flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card-bg)] text-[var(--foreground)] hover:bg-[var(--surface)]"
    >
      {/* Icon swap: beide iconen in 1 cel, de knop verandert nooit van maat. */}
      <span className="icon-swap" data-on={dark || undefined}>
        <Icon name="moon" size={18} className="swap-off" />
        <Icon name="sun" size={18} className="swap-on" />
      </span>
    </button>
  );
}
