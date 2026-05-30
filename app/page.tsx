import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-error-panel";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { DashboardMetrics } from "@/components/dashboard/dashboard-metrics";
import { QueryParamToast } from "@/components/query-param-toast";
import { ApiError, getCurrentUser, getDashboardData } from "@/lib/api";
import { getRoleCards, getRoleHero, getRoleQueueCta } from "@/lib/dashboard";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function Home() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (currentUser.is_superadmin) {
      redirect("/admin");
    }
    const { summary } = await getDashboardData(token);
    const hero = getRoleHero(currentUser.role);
    const cards = getRoleCards(currentUser.role, summary);
    const queueCta = getRoleQueueCta(currentUser.role);

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
          />
          <QueryParamToast
            queryKey="notice"
            title="Success"
            fallbackMessage="Action completed."
            kind="success"
          />
        </Suspense>

        <SidebarNav user={currentUser} activePage="dashboard" />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <DashboardHero hero={hero} queueCta={queueCta} />
          <DashboardMetrics cards={cards} />
        </main>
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
    return <DashboardErrorPanel message={message} />;
  }
}
