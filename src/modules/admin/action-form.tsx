"use client";

import { useRouter } from "next/navigation";
import {
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type State = { error?: string; success?: string; redirectTo?: string };

/**
 * Runs a server action and reports its result as a toast. When the action
 * returns `redirectTo`, the admin is sent there after the toast is shown (the
 * toaster lives in the admin layout, so the toast survives the navigation).
 */
export function ActionForm({
  action,
  children,
  label,
  danger,
  uploadLimitBytes,
}: {
  action: (state: State, form: FormData) => Promise<State>;
  children: ReactNode;
  label: string;
  danger?: boolean;
  uploadLimitBytes?: number;
}) {
  const router = useRouter();
  const [state, submit, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.error) toast.error(state.error);
    if (state.success) toast.success(state.success);
    if (state.redirectTo) router.push(state.redirectTo);
  }, [state, router]);

  return (
    <form
      // `action` keeps the form working before hydration; once hydrated,
      // onSubmit dispatches it instead. A form `action` resets the fields
      // after every run, even when it returns an error, which would throw
      // away what the admin typed.
      action={submit}
      className="form"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (uploadLimitBytes) {
          let total = 0;
          for (const value of data.values()) {
            if (value instanceof File) total += value.size;
          }
          if (total > uploadLimitBytes) {
            toast.error(
              `Tổng dung lượng ảnh mới tối đa ${uploadLimitBytes / 1024 ** 2} MB mỗi lần lưu.`,
            );
            return;
          }
        }
        startTransition(() => submit(data));
      }}
    >
      <fieldset disabled={pending}>
        {children}
        <Button
          variant={danger ? "destructive" : "default"}
          type="submit"
          disabled={pending}
        >
          {pending ? "Đang xử lý…" : label}
        </Button>
      </fieldset>
    </form>
  );
}
