import { redirect } from "next/navigation";
import { AppShell } from "@/app/components/app-shell";
import {
  ApiError,
  getCurrentUser,
  getManagementAging,
  getManagementSummary,
  getOrganizations,
  getQueue,
  type Organization,
} from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { ManagementErrorPanel } from "./components/management-error-panel";
import { ManagementPageView } from "./components/management-page-view";

export default async function ManagementPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const params = (await searchParams) ?? {};
    const currentUser = await getCurrentUser(token);
    const requestedOrganizationId =
      typeof params.organizationId === "string"
        ? params.organizationId
        : Array.isArray(params.organizationId)
          ? (params.organizationId[0] ?? "")
          : "";

    if (currentUser.role !== "MANAGEMENT" && !currentUser.is_superadmin) {
      redirect("/");
    }

    let organizations: Organization[] = [];
    let selectedOrganizationId: string | undefined;

    if (currentUser.is_superadmin) {
      const response = await getOrganizations(token);
      organizations = response.items.filter((item) => item.is_active);
      if (requestedOrganizationId) {
        selectedOrganizationId = organizations.some(
          (item) => item.id === requestedOrganizationId,
        )
          ? requestedOrganizationId
          : undefined;
      }
      if (!selectedOrganizationId) {
        selectedOrganizationId = organizations[0]?.id;
      }
    }

    const [aging, summary, prepQueue, transmitQueue, monitorQueue] =
      await Promise.all([
        getManagementAging(token, {
          organization_id: selectedOrganizationId,
        }),
        getManagementSummary(token, {
          organization_id: selectedOrganizationId,
        }),
        getQueue("preparation", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
          organization_id: selectedOrganizationId,
        }),
        getQueue("transmittal", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
          organization_id: selectedOrganizationId,
        }),
        getQueue("monitoring", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
          organization_id: selectedOrganizationId,
        }),
      ]);

    const stuckCases = [
      ...prepQueue.items.map((i) => ({
        ...i,
        queueName: "preparation" as const,
      })),
      ...transmitQueue.items.map((i) => ({
        ...i,
        queueName: "transmittal" as const,
      })),
      ...monitorQueue.items.map((i) => ({
        ...i,
        queueName: "monitoring" as const,
      })),
    ]
      .sort((a, b) => b.days_in_stage - a.days_in_stage)
      .slice(0, 10);

    return (
      <AppShell
        user={currentUser}
        activePage="operations"
        toasts={[
          {
            queryKey: "error",
            title: "Error",
            fallbackMessage: "An error occurred.",
            kind: "error",
          },
        ]}
      >
        <ManagementPageView
          aging={aging}
          summary={summary}
          stuckCases={stuckCases}
          currentUser={currentUser}
          organizations={organizations}
          selectedOrganizationId={selectedOrganizationId}
        />
      </AppShell>
    );
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return <ManagementErrorPanel message={message} />;
  }
}
