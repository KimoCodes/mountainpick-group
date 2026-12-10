import { Figtree, Inter } from "next/font/google";

// Figtree: self-hosted geometric sans used as the Avenir Next equivalent for headings.
export const headingFont = Figtree({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
export const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
