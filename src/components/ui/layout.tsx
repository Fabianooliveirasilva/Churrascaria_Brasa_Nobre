import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  id,
  title,
  lead,
}: {
  id?: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="mb-8">
      <h2 id={id} className="text-3xl sm:text-4xl">
        {title}
      </h2>
      {lead ? <p className="text-cream-300 mt-3 max-w-[60ch]">{lead}</p> : null}
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="border-copper-400 text-copper-300 inline-block rounded-sm border px-2 py-1 text-sm">
      {children}
    </span>
  );
}
