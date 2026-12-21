import type { NextRequest } from "next/server";
import { followEmailLink } from "@/lib/email-link";

// Where the link in the password reset email lands.
export const GET = (request: NextRequest) => followEmailLink(request, "/reset-password");
