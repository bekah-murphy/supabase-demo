import { LoginForm } from "./form";
import { AuthShell } from "./shell";

export const metadata = { title: "Sign in · Chora" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <AuthShell>
      <LoginForm
        initialMessage={
          from === "email"
            ? "That link couldn’t sign you in. Try your password, or use “Forgot password?” to get a new link."
            : undefined
        }
      />
    </AuthShell>
  );
}
