import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { fontVariables } from "@/modules/site/fonts";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s · Quản trị" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`admin-theme ${fontVariables}`}>
      {children}
      {/* Inside the theme wrapper so toasts get the admin colours and fonts. */}
      <Toaster position="top-right" closeButton />
    </div>
  );
}
