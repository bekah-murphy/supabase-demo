import { LoginForm } from "./form";

export const metadata = { title: "Sign in · Home maintenance" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  return (
    <main className="narrow">
      <p className="muted">Home maintenance</p>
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
