import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { displayFont, sansFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Brasa Nobre",
    images: [
      { url: "/images/espetos-sobre-brasas.jpeg", width: 1200, height: 669 },
    ],
  },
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
