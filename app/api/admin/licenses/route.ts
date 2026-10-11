import { toAdminLicenseView } from "@/lib/admin/view";
import { isAdminAuthorized } from "@/lib/license/adminAuth";
import { getLicenseService } from "@/lib/license/server";
import { routes } from "@/lib/routes";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const licenses = await getLicenseService().listLicenses();
  return NextResponse.json({
    licenses: licenses.map(toAdminLicenseView),
  });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    expiresAt?: string | null;
    productId?: string;
  };

  const created = await getLicenseService().createLicense({
    productId: body.productId,
    expiresAt: body.expiresAt,
  });

  const origin = new URL(request.url).origin;
  return NextResponse.json({
    license: toAdminLicenseView(created.license),
    token: created.token,
    url: `${origin}${routes.token(created.token)}`,
  });
}
