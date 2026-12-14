import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Atkinson_Hyperlegible_Mono } from "next/font/google";
import "./globals.css";

// Atkinson Hyperlegible was drawn by the Braille Institute so every letter and
// figure stays unambiguous; that suits a tool about teaching people and about
// reading numbers like 7.8% and 11.4% at a glance. The mono cut sets times and
// figures that line up.
const sans = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-sans",
});

const mono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Support Trainer OS",
  description:
    "See which support skill to train next, why, and what it changed: needs, cohorts, materials and 90-day impact in one place.",
};

export const viewport: Viewport = {
  themeColor: "#f3f5f7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
