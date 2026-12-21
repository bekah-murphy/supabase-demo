import { AuthShell } from "../login/shell";
import { ResetPasswordForm } from "./form";

export const metadata = { title: "Choose a new password · Chora" };

// Only reachable when signed in, which the emailed reset link does.
export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <h1>Choose a new password</h1>
      <ResetPasswordForm />
    </AuthShell>
  );
}
