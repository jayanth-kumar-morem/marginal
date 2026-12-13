/**
 * The invite-code gate in front of the app (E20.3). The decision is `lib/access.ts`'s `gate`; this
 * file only turns it into a response. The settings are read per request, so rotating a code is an
 * environment change and a restart, not a rebuild.
 */
import { NextResponse, type NextRequest } from "next/server";

// Relative, not `@/lib/…`: the coverage gate runs the tests from the repository root.
import { ACCESS_COOKIE, accessSettings, gate, nowSeconds } from "./lib/access";

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const decision = await gate(
    pathname,
    search,
    request.cookies.get(ACCESS_COOKIE)?.value,
    accessSettings(process.env),
    nowSeconds(),
  );
  if (decision.action === "pass") return NextResponse.next();
  if (decision.action === "unauthorized") {
    return NextResponse.json({ error: "An access code is needed." }, { status: 401 });
  }
  return NextResponse.redirect(new URL(decision.to, request.url));
}

export const config = {
  // Everything except Next's own assets and files with an extension (images, fonts, robots.txt).
  matcher: ["/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)"],
};
