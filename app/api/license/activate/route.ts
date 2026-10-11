import { isDeviceId } from "@/lib/device/id";
import { resolveDeviceId } from "@/lib/device/resolve";
import { buildDeviceCookieValue, DEVICE_COOKIE } from "@/lib/device/session";
import { readDeviceIdFromSession } from "@/lib/device/sessionToken";
import { licenseCookieOptions } from "@/lib/license/cookieOptions";
import { getLicenseService } from "@/lib/license/server";
import { getSessionSecret } from "@/lib/license/secrets";
import {
  buildLicenseCookieValue,
  LICENSE_COOKIE,
} from "@/lib/license/session";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    token?: unknown;
    deviceId?: unknown;
  };
  const token = typeof body.token === "string" ? body.token : "";
  const requestedDeviceId =
    typeof body.deviceId === "string" && isDeviceId(body.deviceId)
      ? body.deviceId
      : null;

  const cookieDeviceId = readDeviceIdFromSession(
    readRawCookie(request.headers.get("cookie") ?? "", DEVICE_COOKIE),
    getSessionSecret(),
  );
  const deviceId = resolveDeviceId(
    cookieDeviceId && isDeviceId(cookieDeviceId) ? cookieDeviceId : null,
    requestedDeviceId,
  );
  const result = await getLicenseService().activateToken(token, deviceId);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, reason: result.reason },
      { status: 403 },
    );
  }

  const response = NextResponse.json({ ok: true, deviceId });
  const options = licenseCookieOptions();
  response.cookies.set(LICENSE_COOKIE, buildLicenseCookieValue(result.license.id), options);
  response.cookies.set(DEVICE_COOKIE, buildDeviceCookieValue(deviceId), options);
  return response;
}

function readRawCookie(header: string, name: string): string | undefined {
  const parts = header.split(/;\s*/);
  const prefix = `${name}=`;
  const match = parts.find((part) => part.startsWith(prefix));
  if (!match) {
    return undefined;
  }
  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch {
    return match.slice(prefix.length);
  }
}
