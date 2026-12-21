import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "./supabase";

// Signs someone in from a link Supabase emailed them, then sends them on.
export async function followEmailLink(request: NextRequest, next: string) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  // The link has expired, or was opened in a different browser from the one
  // that asked for it. (That still confirms a new account's email.)
  return NextResponse.redirect(new URL("/login?from=email", request.url));
}
