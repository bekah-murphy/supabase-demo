"use client";

import { useActionState } from "react";
import { requestPasswordReset, type AuthState } from "../login/actions";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordReset, {});
  return (
    <form action={action} className="fields login">
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} />
      </label>
      <button type="submit" disabled={pending}>Send reset link</button>
      <div role="status" className={state.error ? "notice error" : "notice"}>
        {state.error ?? state.message}
      </div>
    </form>
  );
}
