"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Container } from "@/components/ui/layout";
import { cx } from "@/lib/cx";
import { CartLink } from "./cart/CartLink";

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
    <header className="border-charcoal-700 border-b">
      <Container className="flex flex-wrap items-center gap-x-3 py-3 md:gap-x-8">
        <Link
          href="/"
          className="font-display text-copper-400 inline-flex min-h-12 items-center text-xl whitespace-nowrap sm:text-2xl"
        >
          {name}
        </Link>
        <CartLink className="ml-auto md:order-last md:ml-0" />
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="border-copper-400 min-h-12 rounded-sm border px-4 font-bold md:hidden"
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
              className="hover:text-copper-300 inline-flex min-h-12 items-center"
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
