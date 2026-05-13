import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LP Lock Pool Checker",
  description: "Check LP pool lock data from major GoPlus locker endpoints"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
