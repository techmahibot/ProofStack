"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, intent, secondary = false }: {
  children: string;
  intent?: string;
  secondary?: boolean;
}) {
  const { pending, data } = useFormStatus();
  const waiting = pending && (!intent || data?.get("intent") === intent);
  return (
    <button className={secondary ? "secondary" : undefined} type="submit"
      name={intent ? "intent" : undefined} value={intent} disabled={pending}>
      {waiting ? "Working…" : children}
    </button>
  );
}
