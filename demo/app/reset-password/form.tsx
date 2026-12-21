"use client";

import { useActionState } from "react";
import { updatePassword, type AuthState } from "../login/actions";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} className="fields login">
      <label>
        New password
        <input name="password" type="password" required minLength={8} autoComplete="new-password" />
        <span className="muted">At least 8 characters</span>
      </label>
      <label>
        Repeat new password
        <input name="repeat" type="password" required minLength={8} autoComplete="new-password" />
      </label>
      <button type="submit" disabled={pending}>Save new password</button>
      <div role="status" className={state.error ? "notice error" : "notice"}>
        {state.error}
      </div>
    </form>
  );
}
