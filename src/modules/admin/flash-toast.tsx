"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

/** Messages a server redirect can ask for with `?toast=<key>`. */
const FLASH = {
  deleted: "Đã xóa sản phẩm.",
} as const;

/**
 * Shows a toast requested by a server-side redirect, then removes `toast`
 * from the URL. Only the keys above are shown, so the URL cannot inject text.
 */
export function FlashToast() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const key = params.get("toast");

  useEffect(() => {
    if (!key) return;
    if (Object.hasOwn(FLASH, key)) {
      // A fixed id keeps a re-run (e.g. React dev double effects) to one toast.
      toast.success(FLASH[key as keyof typeof FLASH], { id: `flash-${key}` });
    }
    const rest = new URLSearchParams(params);
    rest.delete("toast");
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [key, params, pathname, router]);

  return null;
}
