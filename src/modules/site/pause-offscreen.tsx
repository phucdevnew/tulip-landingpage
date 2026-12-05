"use client";

import { useEffect } from "react";

/**
 * Marks matching decorative elements with `data-off` while they are outside
 * the viewport, so CSS can pause their animations and save repaints.
 */
export function PauseOffscreen({ selector }: { selector: string }) {
  useEffect(() => {
    const targets = document.querySelectorAll(selector);
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          entry.target.toggleAttribute("data-off", !entry.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [selector]);
  return null;
}
