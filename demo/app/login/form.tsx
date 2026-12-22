"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signIn, signInWithGoogle, signUp, type AuthState } from "./actions";

export function LoginForm({ initialMessage }: { initialMessage?: string }) {
  const [creating, setCreating] = useState(false);
  return (
    <>
      <h1>{creating ? "Create your account" : "Sign in"}</h1>
      <GoogleButton />
      <p className="or muted">or use your email</p>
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

// Works for new and returning people alike: Supabase creates the account the
// first time someone signs in.
function GoogleButton() {
  const [state, action, pending] = useActionState<AuthState>(signInWithGoogle, {});
  return (
    <form action={action}>
      <button type="submit" className="google" disabled={pending}>
        <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      {state.error && <p role="status" className="error">{state.error}</p>}
    </form>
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
