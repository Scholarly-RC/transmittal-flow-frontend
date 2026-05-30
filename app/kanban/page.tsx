import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, getQueue } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { KanbanBoard } from "./components/KanbanBoard";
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
      <div className="dashboard-layout">
        <SidebarNav user={currentUser} activePage="kanban" />
        <main className="dashboard-shell dashboard-content">
          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Workflow Board</p>
                <h1>Kanban</h1>
                <p className="meta-copy">
                  Drag a case card into a new status lane. Required transitions
                  open a confirmation form before commit.
                </p>
              </div>
            </div>
            <KanbanBoard user={currentUser} initialCards={cards} />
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
