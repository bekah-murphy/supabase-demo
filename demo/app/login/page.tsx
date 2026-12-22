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
          from === "failed"
            ? "We couldn’t sign you in. Please try again. If you followed an emailed link, use “Forgot password?” to get a new one."
            : undefined
        }
      />
    </AuthShell>
  );
}
