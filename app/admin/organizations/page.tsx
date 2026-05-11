import { AlertCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import { ApiError, getCurrentUser, getOrganizations } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { BootstrapAdminForOrgModal } from "./components/bootstrap-admin-for-org-modal";
import { CreateOrganizationModal } from "./components/create-organization-modal";
import { DeactivateOrganizationButton } from "./components/deactivate-organization-button";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function OrganizationsAdminPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (!currentUser.is_superadmin) {
      redirect("/");
    }

    const { items: organizations, total } = await getOrganizations(token);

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

        <SidebarNav user={currentUser} activePage="organizations" />

        <main className="dashboard-shell dashboard-content">
          <section className="hero-panel dashboard-hero">
            <div className="hero-panel-inner">
              <div className="hero-copy reveal-up">
                <p className="eyebrow">Superadmin</p>
                <h1>Organizations.</h1>
                <p className="hero-description">
                  Manage organizations and bootstrap org admin accounts.
                </p>
              </div>
            </div>
          </section>

          <section className="section-block">
            <div
              className="section-head"
              style={{ justifyContent: "flex-end" }}
            >
              <CreateOrganizationModal />
            </div>
          </section>

          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Organizations</p>
                <h2>All organizations</h2>
              </div>
              <p className="meta-copy">{total} total</p>
            </div>

            <div className="case-table-wrap">
              <table className="case-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.length === 0 && (
                    <tr>
                      <td colSpan={4} className="case-table-empty">
                        No organizations found.
                      </td>
                    </tr>
                  )}
                  {organizations.map((organization) => (
                    <tr key={organization.id}>
                      <td>
                        <strong>{organization.name}</strong>
                      </td>
                      <td>
                        <span
                          style={{
                            color: organization.is_active
                              ? "#355f42"
                              : "#7b2430",
                            fontWeight: 600,
                            fontSize: "0.84rem",
                          }}
                        >
                          {organization.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td
                        style={{ color: "var(--muted)", fontSize: "0.82rem" }}
                      >
                        {formatDate(organization.created_at)}
                      </td>
                      <td>
                        {organization.is_active ? (
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <BootstrapAdminForOrgModal
                              organizationId={organization.id}
                              organizationName={organization.name}
                            />
                            <DeactivateOrganizationButton
                              organizationId={organization.id}
                              organizationName={organization.name}
                            />
                          </div>
                        ) : (
                          <span className="meta-copy">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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

    const message = error instanceof Error ? error.message : "Unknown error";
    return (
      <main className="dashboard-shell">
        <section className="hero-panel hero-panel-error">
          <div className="error-callout">
            <AlertCircle size={18} />
            <div>
              <p className="eyebrow">Error</p>
              <h1>Could not load organization data.</h1>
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
