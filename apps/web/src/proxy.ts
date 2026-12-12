import { NextResponse } from "next/server";

export function proxy() {
  // Session refresh and route interception hooks will be wired here in FR-AUTH.
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
