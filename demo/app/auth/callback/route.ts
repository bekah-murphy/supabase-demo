import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase";

// Where the link in the confirmation email lands.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }
  // Opening the link in another browser confirms the email but can't sign in.
  return NextResponse.redirect(new URL("/login?from=email", request.url));
}
