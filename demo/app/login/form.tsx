"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, signUp, type AuthState } from "./actions";

export function LoginForm({ initialMessage }: { initialMessage?: string }) {
  const [creating, setCreating] = useState(false);
  return (
    <>
      <h1>{creating ? "Create your account" : "Sign in"}</h1>
      <Fields
        key={creating ? "create" : "sign-in"}
        creating={creating}
        initialMessage={creating ? undefined : initialMessage}
      />
      <p className="muted">
        {creating ? "Already have an account?" : "New here?"}
        <button type="button" className="link" onClick={() => setCreating(!creating)}>
          {creating ? "Sign in" : "Create an account"}
        </button>
      </p>
      {!creating && (
        <p className="muted">
          <Link href="/forgot-password">Forgot password?</Link>
        </p>
      )}
    </>
  );
}

function Fields({ creating, initialMessage }: { creating: boolean; initialMessage?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    creating ? signUp : signIn,
    { message: initialMessage }
  );
  return (
    <form action={action} className="fields login">
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={creating ? 8 : undefined}
          autoComplete={creating ? "new-password" : "current-password"}
        />
        {creating && <span className="muted">At least 8 characters</span>}
      </label>
      <button type="submit" disabled={pending}>
        {creating ? "Create account" : "Sign in"}
      </button>
      <div role="status" className={state.error ? "notice error" : "notice"}>
        {state.error ?? state.message}
      </div>
    </form>
  );
}
