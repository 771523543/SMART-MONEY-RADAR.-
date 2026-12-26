import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SMART MONEY RADAR",
  description: "Read-only multi-chain token discovery and wallet intelligence."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
