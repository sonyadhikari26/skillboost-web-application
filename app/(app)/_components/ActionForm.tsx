"use client";

import { useState, useTransition, type ReactNode } from "react";

type ActionResult = { success: boolean; message?: string };

export default function ActionForm({
  action,
  children,
  className,
  confirmMessage,
}: {
  action: (formData: FormData) => Promise<ActionResult | void>;
  children: ReactNode;
  className?: string;
  confirmMessage?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const onSubmit = (formData: FormData) => {
    if (confirmMessage && !window.confirm(confirmMessage)) {
      return;
    }
    setError("");
    startTransition(async () => {
      try {
        const result = await action(formData);
        if (result && result.success === false) {
          setError(result.message || "Action failed");
        }
      } catch {
        setError("Could not save. Check that the server is running and try a smaller file.");
      }
    });
  };

  return (
    <div className={className} aria-busy={isPending}>
      <form action={onSubmit}>{children}</form>
      {error ? <p className="mt-2 text-xs font-bold text-red-600">{error}</p> : null}
    </div>
  );
}
