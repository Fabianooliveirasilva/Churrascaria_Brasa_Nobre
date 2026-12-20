import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary";

const styles: Record<Variant, string> = {
  primary:
    "border-ember-500 bg-ember-500 text-charcoal-950 hover:bg-ember-600 hover:border-ember-600",
  secondary: "border-copper-400 text-cream-100 hover:bg-charcoal-800",
};

function buttonClass(variant: Variant, className?: string) {
  return cx(
    "inline-flex min-h-12 items-center justify-center rounded-sm border px-6 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    styles[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={buttonClass(variant, className)}
      {...props}
    />
  );
}

export function LinkButton({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
