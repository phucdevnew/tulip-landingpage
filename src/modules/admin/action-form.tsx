"use client";

import { type ReactNode, useActionState, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type State = { error?: string; success?: string };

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
  const [state, submit, pending] = useActionState(action, {});
  const [uploadError, setUploadError] = useState("");
  return (
    <form
      action={submit}
      className="form"
      aria-busy={pending}
      onSubmit={
        uploadLimitBytes
          ? (event) => {
              let total = 0;
              for (const value of new FormData(event.currentTarget).values()) {
                if (value instanceof File) total += value.size;
              }
              if (total > uploadLimitBytes) {
                event.preventDefault();
                setUploadError(
                  `Tổng dung lượng ảnh mới tối đa ${uploadLimitBytes / 1024 ** 2} MB mỗi lần lưu.`,
                );
              } else {
                setUploadError("");
              }
            }
          : undefined
      }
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
      {(uploadError || state.error) && (
        <Alert variant="destructive">
          <AlertDescription>{uploadError || state.error}</AlertDescription>
        </Alert>
      )}
      {state.success && (
        <Alert role="status">
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
