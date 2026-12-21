import type { ReactNode } from "react";
import { Logo } from "../logo";

// The layout shared by the sign-in and password pages.
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="narrow">
      <Logo />
      <p className="muted">Your home maintenance checklist</p>
      {children}
    </main>
  );
}
