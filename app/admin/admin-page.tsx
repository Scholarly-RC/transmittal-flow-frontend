import { redirect } from "next/navigation";
import { ApiError, getOrganizations } from "@/lib/api";
import { getAuthenticatedSession } from "@/lib/auth";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { SuperadminDashboardView } from "./components/superadmin-dashboard-view";

export default async function SuperadminDashboardPage() {
  try {
    const { token, currentUser } = await getAuthenticatedSession();
    if (!currentUser.is_superadmin) {
      redirect("/");
    }

    const { items: organizations } = await getOrganizations(token);

    return <SuperadminDashboardView organizations={organizations} />;
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}
