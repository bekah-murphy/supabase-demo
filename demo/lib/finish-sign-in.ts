import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "./supabase";

// Finishes signing someone in when they arrive back from an emailed link or
// from Google, then sends them on.
export async function finishSignIn(request: NextRequest, next: string) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  // They cancelled at Google, or an emailed link has expired or was opened in
  // a different browser. (That still confirms a new account's email.)
  return NextResponse.redirect(new URL("/login?from=failed", request.url));
}
