import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "@zealakit/toggle — Next.js Example",
  description:
    "Server-rendered React 19 + Next.js App Router showcase for Switch, ToggleButton, and ToggleGroup.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
