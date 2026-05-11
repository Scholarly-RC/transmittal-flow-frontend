import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { createUserAction } from "@/app/actions/users";
import { ApiError, getCurrentUser, getUsers } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { QueryParamToast } from "@/components/query-param-toast";
import { UsersTable } from "./components/users-table";

const ROLES = [
  "REGISTRATION",
  "WARD",
  "BILLING",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "LIAISON",
  "MONITORING",
  "MANAGEMENT",
];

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

        <aside className="dashboard-sidebar reveal-up">
          <div className="sidebar-block">
            <p className="eyebrow">Transmittal Flow</p>
            <h2>Navigation</h2>
            <p className="meta-copy">
              Signed in as{" "}
              <strong>{currentUser.name || currentUser.username}</strong>
            </p>
          </div>
          <nav className="sidebar-nav" aria-label="Main navigation">
            <Link href="/" className="sidebar-link">
              Dashboard
            </Link>
            <Link href="/cases/new" className="sidebar-link">
              Create Case
            </Link>
            <Link href="/queues/preparation" className="sidebar-link">
              Queues
            </Link>
            <div className="sidebar-submenu">
              <Link href="/queues/preparation" className="sidebar-sublink">
                Preparation
              </Link>
              <Link href="/queues/transmittal" className="sidebar-sublink">
                Transmittal
              </Link>
              <Link href="/queues/monitoring" className="sidebar-sublink">
                Monitoring
              </Link>
            </div>
            <Link href="/management" className="sidebar-link">
              Management
            </Link>
            <Link href="/users" className="sidebar-link sidebar-link-active">
              Users
            </Link>
          </nav>
          <div className="sidebar-block sidebar-block-bottom">
            <form action={logoutAction}>
              <button type="submit" className="logout-button">
                Sign out
              </button>
            </form>
          </div>
        </aside>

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
            <div className="section-head">
              <div>
                <p className="eyebrow">New Account</p>
                <h2>Create user</h2>
              </div>
            </div>

            <form action={createUserAction} className="action-card">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "0.55rem",
                }}
              >
                <label>
                  Name
                  <input name="name" placeholder="Full name (optional)" />
                </label>
                <label>
                  Username
                  <input
                    name="username"
                    required
                    minLength={3}
                    placeholder="e.g. jdelacruz"
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    placeholder="Min 8 characters"
                  />
                </label>
                <label>
                  Role
                  <select name="role" required>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" style={{ marginTop: "0.25rem" }}>
                Create User
              </button>
            </form>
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
