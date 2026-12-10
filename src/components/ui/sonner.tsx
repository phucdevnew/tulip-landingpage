"use client";

import {
  CircleCheck,
  Info,
  Loader2,
  OctagonX,
  TriangleAlert,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/**
 * shadcn's Sonner toaster, without next-themes (the admin is light only).
 * Colours come from the surrounding theme variables.
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-primary" />,
        info: <Info className="size-4" />,
        warning: <TriangleAlert className="size-4" />,
        error: <OctagonX className="size-4 text-destructive" />,
        loading: <Loader2 className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "#fff",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--line)",
          "--border-radius": "0.9rem",
        } as CSSProperties
      }
      toastOptions={{
        style: {
          fontFamily: "inherit",
          boxShadow: "0 10px 30px rgb(120 40 90 / 0.15)",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
