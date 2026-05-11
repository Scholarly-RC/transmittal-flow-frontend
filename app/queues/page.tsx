import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { ApiError, getCurrentUser } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function QueuesIndexPage() {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  try {
    const currentUser = await getCurrentUser(token);
    if (currentUser.is_superadmin) {
      redirect("/admin");
    }

    return (
      <div className="dashboard-layout">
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
            <Link
              href="/queues/preparation"
              className="sidebar-link sidebar-link-active"
            >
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
          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Queues</p>
                <h1>Select a queue page</h1>
              </div>
            </div>
            <div className="hero-metric-grid">
              <Link
                href="/queues/preparation"
                className="metric-card !gap-0 !shadow-none"
              >
                <span>Preparation Queue</span>
                <strong>Open</strong>
              </Link>
              <Link
                href="/queues/transmittal"
                className="metric-card !gap-0 !shadow-none"
              >
                <span>Transmittal Queue</span>
                <strong>Open</strong>
              </Link>
              <Link
                href="/queues/monitoring"
                className="metric-card !gap-0 !shadow-none"
              >
                <span>Monitoring Queue</span>
                <strong>Open</strong>
              </Link>
            </div>
          </section>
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
    throw error;
  }
}
