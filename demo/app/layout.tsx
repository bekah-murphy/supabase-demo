import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Home maintenance",
  description: "A checklist of home maintenance tasks and when they are due.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
