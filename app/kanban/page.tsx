import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import { ApiError, getCurrentUser, getQueue } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { KanbanBoardClient } from "./components/KanbanBoardClient";
import { buildKanbanCards } from "./lib";

export default async function KanbanPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    const [preparation, transmittal, monitoring] = await Promise.all([
      getQueue("preparation", token, { limit: 50 }),
      getQueue("transmittal", token, { limit: 50 }),
      getQueue("monitoring", token, { limit: 50 }),
    ]);

    const allItems = [
      ...preparation.items,
      ...transmittal.items,
      ...monitoring.items,
    ];
    const unique = new Map(allItems.map((item) => [item.case_id, item]));
    const cards = buildKanbanCards(Array.from(unique.values()));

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
        <SidebarNav user={currentUser} activePage="kanban" />
        <main className="w-full min-w-0 px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
          <section className="mt-4">
            <KanbanBoardClient user={currentUser} initialCards={cards} />
          </section>
        </main>
      </div>
    );
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}
