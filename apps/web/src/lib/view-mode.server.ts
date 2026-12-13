/**
 * The visitor's mode, for a server component (E20.5). Reads the request's cookie through
 * `next/headers`; the reader is injectable so the function can be tested outside a request.
 */
import { cookies } from "next/headers";

import { parseViewMode, VIEW_COOKIE, type ViewMode } from "./view-mode";

type CookieReader = () => Promise<{ get(name: string): { value: string } | undefined }>;

export async function currentMode(read: CookieReader = cookies): Promise<ViewMode> {
  return parseViewMode((await read()).get(VIEW_COOKIE)?.value);
}
