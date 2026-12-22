import type { NextRequest } from "next/server";
import { finishSignIn } from "@/lib/finish-sign-in";

// Where Google sign-in and the link in the confirmation email land.
export const GET = (request: NextRequest) => finishSignIn(request, "/");
