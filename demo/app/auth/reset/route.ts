import type { NextRequest } from "next/server";
import { finishSignIn } from "@/lib/finish-sign-in";

// Where the link in the password reset email lands.
export const GET = (request: NextRequest) => finishSignIn(request, "/reset-password");
