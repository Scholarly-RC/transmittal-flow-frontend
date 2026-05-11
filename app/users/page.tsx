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
      <div className="dashboard-layout">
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

        <main className="dashboard-shell dashboard-content">
          <section className="hero-panel dashboard-hero">
            <div className="hero-panel-inner">
              <div className="hero-copy reveal-up">
                <p className="eyebrow">Management</p>
                <h1>User accounts.</h1>
                <p className="hero-description">
                  Create and manage staff accounts. Only MANAGEMENT users can
                  access this page.
                </p>
              </div>
            </div>
          </section>

          <section className="section-block">
            <div
              className="section-head"
              style={{ justifyContent: "flex-end" }}
            >
              <CreateUserModal />
            </div>
          </section>

          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Staff</p>
                <h2>All users</h2>
              </div>
              <p className="meta-copy">{total} total</p>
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
      <main className="dashboard-shell">
        <section className="hero-panel hero-panel-error">
          <div className="error-callout">
            <AlertCircle size={18} />
            <div>
              <p className="eyebrow">Error</p>
              <h1>Could not load user data.</h1>
              <p className="hero-description">
                Verify API connection and login state, then retry.
              </p>
              <p className="error-detail">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}
