import Link from "next/link";
import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, getOrganizations } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function SuperadminDashboardPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (!currentUser.is_superadmin) {
      redirect("/");
    }

    const { items: organizations } = await getOrganizations(token);
    const activeCount = organizations.filter((org) => org.is_active).length;
    const inactiveCount = organizations.length - activeCount;

    return (
      <div className="dashboard-layout">
        <SidebarNav user={currentUser} activePage="dashboard" />

        <main className="dashboard-shell dashboard-content">
          <section className="hero-panel dashboard-hero">
            <div className="hero-panel-inner">
              <div className="hero-copy reveal-up">
                <p className="eyebrow">Superadmin</p>
                <h1>Platform dashboard.</h1>
                <p className="hero-description">
                  Global organization status and platform administration.
                </p>
                <Link href="/admin/organizations" className="hero-cta">
                  Open Organization Management →
                </Link>
              </div>
            </div>
          </section>

          <section className="section-block">
            <div className="hero-metric-grid">
              <article className="metric-card !gap-0 !shadow-none">
                <span>Total Organizations</span>
                <strong>{organizations.length}</strong>
              </article>
              <article className="metric-card !gap-0 !shadow-none">
                <span>Active Organizations</span>
                <strong>{activeCount}</strong>
              </article>
              <article className="metric-card !gap-0 !shadow-none metric-card-rose">
                <span>Inactive Organizations</span>
                <strong>{inactiveCount}</strong>
              </article>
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
