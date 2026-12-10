"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";

/**
 * A page shown over the current admin page (an intercepted route). Closing it
 * goes back, so the URL and history match what is on screen. It renders in
 * place (no portal) to keep the admin theme, and ignores clicks outside so a
 * stray click cannot throw away a half-filled form.
 */
export function RouteModal({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <Dialog.Root
      defaultOpen
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
    >
      <Dialog.Overlay className="admin-modal-overlay" />
      <Dialog.Content
        className="admin-modal"
        aria-describedby={undefined}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <header className="admin-modal-head">
          <div>
            <Dialog.Title className="admin-title">{title}</Dialog.Title>
            {description && <p>{description}</p>}
          </div>
          <Dialog.Close className="admin-modal-close" aria-label="Đóng">
            <X aria-hidden="true" size={18} />
          </Dialog.Close>
        </header>
        <div className="admin-modal-body">{children}</div>
      </Dialog.Content>
    </Dialog.Root>
  );
}
