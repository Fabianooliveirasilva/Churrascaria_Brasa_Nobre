import type { Metadata } from "next";
import { displayFont, sansFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Brasa Nobre — Churrascaria",
    template: "%s — Brasa Nobre",
  },
  description:
    "Churrascaria brasileira: rodízio, à la carte, reservas e pedidos.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${displayFont.variable} ${sansFont.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}
