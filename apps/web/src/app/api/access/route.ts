/**
 * `POST /api/access` takes an access code and returns a pass cookie. `DELETE` signs the visitor out
 * (E20.3). The whole of it is `handleAccess`, which is tested directly.
 */
import { accessSettings, handleAccess, nowSeconds } from "../../../lib/access";

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

function handler(request: Request): Promise<Response> {
  return handleAccess(request, { settings: accessSettings(process.env), now: nowSeconds(), sleep });
}

export const POST = handler;
export const DELETE = handler;
