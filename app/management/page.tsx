import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import {
  ApiError,
  getCurrentUser,
  getManagementAging,
  getManagementSummary,
  getQueue,
} from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { ManagementErrorPanel } from "./components/management-error-panel";
import { ManagementPageView } from "./components/management-page-view";

export default async function ManagementPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);

    if (currentUser.role !== "MANAGEMENT") {
      redirect("/");
    }

    const [aging, summary, prepQueue, transmitQueue, monitorQueue] =
      await Promise.all([
        getManagementAging(token),
        getManagementSummary(token),
        getQueue("preparation", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
        }),
        getQueue("transmittal", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
        }),
        getQueue("monitoring", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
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
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
          />
        </Suspense>

        <SidebarNav user={currentUser} activePage="management" />

        <ManagementPageView
          aging={aging}
          summary={summary}
          stuckCases={stuckCases}
        />
      </div>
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
