import Link from "next/link";
import { AuthShell } from "../login/shell";
import { ForgotPasswordForm } from "./form";

export const metadata = { title: "Forgot password · Chora" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <h1>Forgot your password?</h1>
      <p>Enter your email and we’ll send you a link to choose a new one.</p>
      <ForgotPasswordForm />
      <p className="muted">
        <Link href="/login">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
