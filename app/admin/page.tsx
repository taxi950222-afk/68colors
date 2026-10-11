import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { toAdminLicenseView } from "@/lib/admin/view";
import { isAdminSession } from "@/lib/admin/session";
import { getLicenseService } from "@/lib/license/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const signedIn = await isAdminSession();
  if (!signedIn) {
    return <AdminLogin />;
  }
  const licenses = await getLicenseService().listLicenses();
  return <AdminDashboard licenses={licenses.map(toAdminLicenseView)} />;
}
