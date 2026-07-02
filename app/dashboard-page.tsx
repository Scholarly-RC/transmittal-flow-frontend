import { redirect } from "next/navigation";
import { DashboardErrorPanel } from "@/components/dashboard/dashboard-error-panel";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { DashboardMetrics } from "@/components/dashboard/dashboard-metrics";
import { QueryParamToasts } from "@/components/query-param-toasts";
import { ApiError, getDashboardData } from "@/lib/api";
import { getAuthenticatedSession } from "@/lib/auth";
import { getRoleCards, getRoleHero, getRoleQueueCta } from "@/lib/dashboard";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";

export default async function DashboardPage() {
  try {
    const { token, currentUser } = await getAuthenticatedSession();
    if (currentUser.is_superadmin) {
      redirect("/admin");
    }

    const { summary } = await getDashboardData(token);
    const hero = getRoleHero(currentUser.role);
    const cards = getRoleCards(currentUser.role, summary);
    const queueCta = getRoleQueueCta(currentUser.role);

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

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <DashboardHero hero={hero} queueCta={queueCta} />
          <DashboardMetrics cards={cards} />
        </main>
      </>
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
