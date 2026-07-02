import { redirect } from "next/navigation";
import { QueryParamToasts } from "@/components/query-param-toasts";
import {
  ApiError,
  getOrganizations,
  getQueue,
  type Organization,
} from "@/lib/api";
import { getAuthenticatedSession } from "@/lib/auth";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { KanbanPageView } from "./components/kanban-page-view";
import { buildKanbanCards } from "./lib";

type KanbanPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_SIZE = 50;

function toLimit(value: string | string[] | undefined) {
  const raw =
    typeof value === "string" ? value : Array.isArray(value) ? value[0] : "0";
  const parsed = Number.parseInt(raw ?? "0", 10);
  if (Number.isNaN(parsed) || parsed < PAGE_SIZE) return PAGE_SIZE;
  return parsed;
}

export default async function WorkflowPage({ searchParams }: KanbanPageProps) {
  try {
    const { token, currentUser } = await getAuthenticatedSession();
    const params = (await searchParams) ?? {};
    const rawSearch = params.search;
    const search =
      typeof rawSearch === "string"
        ? rawSearch
        : Array.isArray(rawSearch)
          ? (rawSearch[0] ?? "")
          : "";
    const preparationLimit = toLimit(params.preparationLimit);
    const transmittalLimit = toLimit(params.transmittalLimit);
    const monitoringLimit = toLimit(params.monitoringLimit);
    const requestedOrganizationId =
      typeof params.organizationId === "string"
        ? params.organizationId
        : Array.isArray(params.organizationId)
          ? (params.organizationId[0] ?? "")
          : "";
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

    const [preparation, transmittal, monitoring] = await Promise.all([
      getQueue("preparation", token, {
        limit: preparationLimit,
        search,
        organization_id: selectedOrganizationId,
      }),
      getQueue("transmittal", token, {
        limit: transmittalLimit,
        search,
        organization_id: selectedOrganizationId,
      }),
      getQueue("monitoring", token, {
        limit: monitoringLimit,
        search,
        organization_id: selectedOrganizationId,
        include_closed: true,
      }),
    ]);

    const allItems = [
      ...preparation.items,
      ...transmittal.items,
      ...monitoring.items,
    ];
    const unique = new Map(allItems.map((item) => [item.case_id, item]));
    const cards = buildKanbanCards(Array.from(unique.values()));

    return (
      <>
        <QueryParamToasts
          toasts={[
            {
              queryKey: "error",
              title: "Error",
              fallbackMessage: "An error occurred.",
              kind: "error",
            },
            {
              queryKey: "notice",
              title: "Success",
              fallbackMessage: "Action completed.",
              kind: "success",
            },
          ]}
        />
        <div className="pt-4 max-[1080px]:pt-0">
          <KanbanPageView
            currentUser={currentUser}
            cards={cards}
            search={search}
            organizations={organizations}
            selectedOrganizationId={selectedOrganizationId}
            loadMore={{
              pageSize: PAGE_SIZE,
              preparation: {
                total: preparation.total,
                shown: preparation.items.length,
                limit: preparationLimit,
              },
              transmittal: {
                total: transmittal.total,
                shown: transmittal.items.length,
                limit: transmittalLimit,
              },
              monitoring: {
                total: monitoring.total,
                shown: monitoring.items.length,
                limit: monitoringLimit,
              },
            }}
          />
        </div>
      </>
    );
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}
