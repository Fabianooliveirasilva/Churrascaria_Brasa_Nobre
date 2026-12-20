"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const noop = () => () => {};

/** Bloqueia os campos até o React assumir a página, para nada digitado se perder. */
export function Hydrated({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return (
    <fieldset disabled={!ready} className="contents">
      {children}
    </fieldset>
  );
}
