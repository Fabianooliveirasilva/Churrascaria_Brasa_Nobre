"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

const LINKS = [
  { href: "/rodizio", label: "Rodízio" },
  { href: "/cardapio", label: "Cardápio" },
  { href: "/reservas", label: "Reservas" },
];

export function Header({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="border-b border-charcoal-700">
      <Container className="flex flex-wrap items-center gap-x-8 py-3">
        <Link href="/" className="inline-flex min-h-12 items-center font-display text-2xl text-copper-400">
          {name}
        </Link>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="ml-auto min-h-12 rounded-sm border border-copper-400 px-4 font-bold md:hidden"
        >
          Menu
        </button>
        <nav
          id="menu"
          aria-label="Principal"
          className={cx(
            "w-full flex-col gap-1 py-3 md:ml-auto md:flex md:w-auto md:flex-row md:items-center md:gap-6 md:py-0",
            open ? "flex" : "hidden",
          )}
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="inline-flex min-h-12 items-center hover:text-copper-300"
            >
              {link.label}
            </Link>
          ))}
          <LinkButton href="/reservas" onClick={() => setOpen(false)}>
            Reservar mesa
          </LinkButton>
        </nav>
      </Container>
    </header>
  );
}
