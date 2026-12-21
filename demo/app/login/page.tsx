import { Logo } from "../logo";
import { LoginForm } from "./form";

export const metadata = { title: "Sign in · Chora" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <main className="narrow">
      <Logo />
      <p className="muted">Your home maintenance checklist</p>
      <LoginForm
        initialMessage={
          from === "email"
            ? "Sign in to continue. If that fails, your confirmation link may have expired."
            : undefined
        }
      />
    </main>
  );
}
