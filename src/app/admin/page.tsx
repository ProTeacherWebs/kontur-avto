import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { isAdminRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminRequest();
  return <AdminDashboard initialAuthenticated={authenticated} />;
}
