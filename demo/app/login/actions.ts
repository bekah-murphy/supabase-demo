"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

export type AuthState = { error?: string; message?: string; email?: string };

function credentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = credentials(formData);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message, email };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function signInWithGoogle(): Promise<AuthState> {
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message };
  redirect(data.url);
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = credentials(formData);
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message, email };

  if (!data.session) {
    return {
      message: `Check ${email} for a confirmation link, then sign in. If you already have an account, just sign in.`,
      email,
    };
  }
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordReset(
  _: AuthState,
  formData: FormData
): Promise<AuthState> {
  const { email } = credentials(formData);
  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/reset`,
  });
  if (error) return { error: error.message, email };

  // Worded so it doesn't reveal whether the account exists.
  return {
    message: `If ${email} has an account, a reset link is on its way. Open it in this browser.`,
    email,
  };
}

export async function updatePassword(
  _: AuthState,
  formData: FormData
): Promise<AuthState> {
  const { password } = credentials(formData);
  if (password !== String(formData.get("repeat") ?? "")) {
    return { error: "The passwords don’t match." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  // Sign out anyone still using the old password on other devices.
  await supabase.auth.signOut({ scope: "others" });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/login");
}
