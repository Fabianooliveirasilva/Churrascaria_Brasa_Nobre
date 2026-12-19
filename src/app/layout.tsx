import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brasa Nobre — Churrascaria",
  description: "Churrascaria brasileira: rodízio, à la carte, reservas e pedidos.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
