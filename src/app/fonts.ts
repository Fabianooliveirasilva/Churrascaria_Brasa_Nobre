import { Bodoni_Moda, Figtree } from "next/font/google";

export const displayFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-bodoni",
});

export const sansFont = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});
