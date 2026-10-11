import { toAdminLicenseView } from "@/lib/admin/view";
import { isAdminAuthorized } from "@/lib/license/adminAuth";
import { getLicenseService } from "@/lib/license/server";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const license = await getLicenseService().resetDevice(id);
  if (!license) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  return NextResponse.json({ license: toAdminLicenseView(license) });
}
