import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { ApiError, getCurrentUser, getDashboardData } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { QueryParamToast } from "@/components/query-param-toast";

export default async function Home() {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  try {
    const currentUser = await getCurrentUser(token);
    const { summary } = await getDashboardData(token);

    const summaryCards = [
      { label: "Active Claims", value: summary.all_active_claims },
      {
        label: "Ready For Transmittal",
        value: summary.ready_for_transmittal_cases,
      },
      { label: "Returned Claims", value: summary.returned_claims },
      { label: "Closed Claims", value: summary.closed_claims },
    ];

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
            <Link href="/" className="sidebar-link sidebar-link-active">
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
            {currentUser.role === "MANAGEMENT" && (
              <>
                <Link href="/management" className="sidebar-link">
                  Management
                </Link>
                <Link href="/users" className="sidebar-link">
                  Users
                </Link>
              </>
            )}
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
                <p className="eyebrow">Dashboard</p>
                <h1>Daily claims command view.</h1>
                <p className="hero-description">
                  High-level operations summary for active PhilHealth claims.
                </p>
              </div>
            </div>
          </section>

          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Overview</p>
                <h2>Current totals</h2>
              </div>
            </div>
            <div className="hero-metric-grid">
              {summaryCards.map((card) => (
                <article
                  key={card.label}
                  className="metric-card !gap-0 !shadow-none"
                >
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
                </article>
              ))}
            </div>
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
              <p className="eyebrow">Backend unavailable</p>
              <h1>Dashboard could not load backend data.</h1>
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
