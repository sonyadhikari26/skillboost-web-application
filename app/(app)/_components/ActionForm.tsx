"use client";

import { useState, useTransition, type ReactNode } from "react";

type ActionResult = { success: boolean; message?: string };

export default function ActionForm({
  action,
  children,
  className,
}: {
  action: (formData: FormData) => Promise<ActionResult | void>;
  children: ReactNode;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const onSubmit = (formData: FormData) => {
    setError("");
    startTransition(async () => {
      const result = await action(formData);
      if (result && result.success === false) {
        setError(result.message || "Action failed");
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
