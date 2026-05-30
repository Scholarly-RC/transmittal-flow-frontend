import { AlertCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import { ApiError, getCurrentUser, getUsers } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { CreateUserModal } from "./components/create-user-modal";
import { UsersTable } from "./components/users-table";

export default async function UsersPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);

    if (currentUser.role !== "MANAGEMENT") {
      redirect("/");
    }

    const { items: users, total } = await getUsers(token);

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

        <SidebarNav user={currentUser} activePage="users" />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="relative mb-[0.25rem] grid gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
            <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
            <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
              <div className="animate-[revealUp_520ms_ease_both]">
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Management
                </p>
                <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                  User accounts.
                </h1>
                <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                  Create and manage staff accounts. Only MANAGEMENT users can
                  access this page.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-4">
            <div className="mb-[0.72rem] flex items-end justify-end">
              <CreateUserModal />
            </div>
          </section>

          <section className="mt-4">
            <div className="mb-[0.72rem] flex items-end justify-between">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Staff
                </p>
                <h2 className="mt-[0.2rem] mb-0 text-[1.35rem]">All users</h2>
              </div>
              <p className="text-[0.84rem] text-muted">{total} total</p>
            </div>

            <UsersTable users={users} currentUserId={currentUser.id} />
          </section>
        </main>
      </div>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return (
      <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <section className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
          <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
          <div className="flex items-start gap-4">
            <AlertCircle size={18} />
            <div>
              <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                Error
              </p>
              <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                Could not load user data.
              </h1>
              <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                Verify API connection and login state, then retry.
              </p>
              <p className="text-ink-soft">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}
