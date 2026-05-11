import Link from "next/link";
import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, searchCases } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  try {
    const currentUser = await getCurrentUser(token);
    const results = query ? await searchCases(token, query) : null;

    return (
      <div className="dashboard-layout">
        <SidebarNav user={currentUser} activePage="search" />

        <main className="dashboard-shell dashboard-content">
          <section className="hero-panel dashboard-hero">
            <div className="hero-panel-inner">
              <div className="hero-copy reveal-up">
                <p className="eyebrow">Case Search</p>
                <h1>Find a case.</h1>
                <p className="hero-description">
                  Search by case number, patient name, or PhilHealth PIN.
                </p>
              </div>
            </div>
          </section>

          <section className="section-block reveal-up">
            <form method="GET" action="/search" className="search-form">
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Case number, patient name, or PIN…"
                className="search-input"
              />
              <button type="submit" className="search-submit">
                Search
              </button>
            </form>

            {results === null && (
              <p className="detail-subtitle" style={{ marginTop: "1.5rem" }}>
                Enter a search term above to find cases.
              </p>
            )}

            {results !== null && results.items.length === 0 && (
              <p className="detail-subtitle" style={{ marginTop: "1.5rem" }}>
                No cases found for &ldquo;{query}&rdquo;.
              </p>
            )}

            {results !== null && results.items.length > 0 && (
              <div style={{ marginTop: "1.5rem" }}>
                <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>
                  {results.total} result{results.total !== 1 ? "s" : ""}
                  {results.total > results.items.length
                    ? ` — showing first ${results.items.length}`
                    : ""}
                </p>
                <div className="queue-list">
                  {results.items.map((c) => (
                    <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      className="queue-card"
                    >
                      <div className="queue-card-top">
                        <span className="case-code">{c.case_number}</span>
                        <span className="case-state">
                          {c.sub_status || c.main_status}
                        </span>
                      </div>
                      <strong>{c.patient_name}</strong>
                      <p>
                        {c.ward_unit} · {c.attending_physician}
                      </p>
                      <div className="queue-meta">
                        <span>{c.current_owner_role}</span>
                        <span>{c.main_status}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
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
