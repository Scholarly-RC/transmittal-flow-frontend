import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import {
  ApiError,
  getCurrentUser,
  getManagementAging,
  getManagementSummary,
  getQueue,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { QueryParamToast } from "@/components/query-param-toast";

function agingColor(minDays: number): string {
  if (minDays >= 31) return "#9f2f4b";
  if (minDays >= 15) return "#b05a15";
  if (minDays >= 8) return "#9a6110";
  return "var(--foreground)";
}

function agingBg(minDays: number): string {
  if (minDays >= 31) return "rgba(186,79,93,0.08)";
  if (minDays >= 15) return "rgba(201,109,69,0.08)";
  if (minDays >= 8) return "rgba(217,164,65,0.08)";
  return "transparent";
}

const QUEUE_LABELS: Record<string, string> = {
  preparation: "Preparation",
  transmittal: "Transmittal",
  monitoring: "Monitoring",
};

const QUEUE_HREFS: Record<string, string> = {
  preparation: "/queues/preparation",
  transmittal: "/queues/transmittal",
  monitoring: "/queues/monitoring",
};

export default async function ManagementPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);

    if (currentUser.role !== "MANAGEMENT") {
      redirect("/");
    }

    const [aging, summary, prepQueue, transmitQueue, monitorQueue] =
      await Promise.all([
        getManagementAging(token),
        getManagementSummary(token),
        getQueue("preparation", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
        }),
        getQueue("transmittal", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
        }),
        getQueue("monitoring", token, {
          sort: "days_in_stage",
          order: "desc",
          limit: 10,
        }),
      ]);

    const stuckCases = [
      ...prepQueue.items.map((i) => ({ ...i, queueName: "preparation" as const })),
      ...transmitQueue.items.map((i) => ({ ...i, queueName: "transmittal" as const })),
      ...monitorQueue.items.map((i) => ({ ...i, queueName: "monitoring" as const })),
    ]
      .sort((a, b) => b.days_in_stage - a.days_in_stage)
      .slice(0, 10);

    return (
      <div className="dashboard-layout">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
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
            <Link
              href="/management"
              className="sidebar-link sidebar-link-active"
            >
              Management
            </Link>
            <Link href="/users" className="sidebar-link">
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
                <h1>Pipeline overview.</h1>
                <p className="hero-description">
                  Queue health, aging, and longest-waiting cases across the
                  entire claims pipeline.
                </p>
              </div>
              <div className="hero-side">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.55rem",
                  }}
                >
                  <article className="metric-card !gap-0 !shadow-none">
                    <span>Active Cases</span>
                    <strong>{summary.total_active_cases}</strong>
                  </article>
                  <article className="metric-card !gap-0 !shadow-none metric-card-rose">
                    <span>Delayed Cases</span>
                    <strong>{summary.total_delayed_cases}</strong>
                  </article>
                </div>
              </div>
            </div>
          </section>

          {/* Queue Summary */}
          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Queues</p>
                <h2>Stage breakdown</h2>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0,1fr))",
                gap: "0.8rem",
              }}
            >
              {summary.queues.map((q) => (
                <Link
                  key={q.queue}
                  href={QUEUE_HREFS[q.queue] ?? "/queues/preparation"}
                  className="detail-card management-card"
                  style={{ textDecoration: "none" }}
                >
                  <p className="eyebrow" style={{ marginBottom: "0.2rem" }}>
                    {QUEUE_LABELS[q.queue] ?? q.queue}
                  </p>
                  <h3 style={{ margin: "0 0 0.75rem", fontSize: "2rem", lineHeight: 1 }}>
                    {q.total_cases}
                    <span
                      style={{
                        fontSize: "0.78rem",
                        fontFamily: "var(--font-mono)",
                        color: "var(--muted)",
                        marginLeft: "0.4rem",
                        fontWeight: 400,
                      }}
                    >
                      cases
                    </span>
                  </h3>
                  <div className="aging-list" style={{ marginTop: 0 }}>
                    <div className="aging-row" style={{ padding: "0.35rem 0" }}>
                      <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                        Delayed
                      </span>
                      <strong
                        style={{
                          color: q.delayed_cases > 0 ? "#9a6110" : "inherit",
                          fontSize: "0.9rem",
                        }}
                      >
                        {q.delayed_cases}
                      </strong>
                    </div>
                    <div className="aging-row" style={{ padding: "0.35rem 0" }}>
                      <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                        Deficient
                      </span>
                      <strong
                        style={{
                          color: q.deficient_cases > 0 ? "#b05a15" : "inherit",
                          fontSize: "0.9rem",
                        }}
                      >
                        {q.deficient_cases}
                      </strong>
                    </div>
                    <div
                      className="aging-row"
                      style={{ padding: "0.35rem 0", borderBottom: "none" }}
                    >
                      <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                        Returned
                      </span>
                      <strong
                        style={{
                          color: q.returned_cases > 0 ? "#9f2f4b" : "inherit",
                          fontSize: "0.9rem",
                        }}
                      >
                        {q.returned_cases}
                      </strong>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Aging Buckets */}
          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Aging</p>
                <h2>Days in stage</h2>
              </div>
              <p className="meta-copy">
                Generated{" "}
                {new Date(aging.generated_at).toLocaleTimeString("en-PH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <div className="management-grid">
              {/* Bucket breakdown */}
              <div className="detail-card management-card">
                <h3>All queues</h3>
                <div className="aging-list">
                  {aging.buckets.map((bucket) => (
                    <div
                      key={bucket.label}
                      className="aging-row"
                      style={{
                        borderRadius: "8px",
                        padding: "0.55rem 0.6rem",
                        background: agingBg(bucket.min_days),
                        borderBottom: "none",
                        border: `1px solid ${bucket.count > 0 && bucket.min_days >= 8 ? "rgba(0,0,0,0.06)" : "transparent"}`,
                      }}
                    >
                      <span style={{ fontSize: "0.86rem" }}>{bucket.label}</span>
                      <strong
                        style={{
                          fontSize: "1.05rem",
                          color: agingColor(bucket.min_days),
                        }}
                      >
                        {bucket.count}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delayed by queue */}
              <div className="detail-card management-card">
                <h3>Delayed by queue</h3>
                <div className="aging-list">
                  {Object.entries(aging.delayed_by_queue).map(
                    ([queue, count]) => (
                      <Link
                        key={queue}
                        href={QUEUE_HREFS[queue] ?? "/queues/preparation"}
                        className="aging-row"
                        style={{
                          textDecoration: "none",
                          borderRadius: "8px",
                          padding: "0.55rem 0.6rem",
                          background:
                            count > 0 ? "rgba(201,109,69,0.06)" : "transparent",
                          borderBottom: "none",
                          border: "1px solid transparent",
                          transition: "background 120ms",
                        }}
                      >
                        <span style={{ fontSize: "0.86rem" }}>
                          {QUEUE_LABELS[queue] ?? queue}
                        </span>
                        <strong
                          style={{
                            fontSize: "1.05rem",
                            color: count > 0 ? "#b05a15" : "var(--muted)",
                          }}
                        >
                          {count}
                        </strong>
                      </Link>
                    ),
                  )}
                </div>
                <p className="meta-copy" style={{ marginTop: "0.9rem" }}>
                  Delayed = more than 7 days in stage.
                </p>
              </div>
            </div>
          </section>

          {/* Stuck Cases */}
          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Attention Required</p>
                <h2>Longest-waiting cases</h2>
              </div>
              <p className="meta-copy">Top 10 across all queues</p>
            </div>

            <div className="case-table-wrap">
              <table className="case-table">
                <thead>
                  <tr>
                    <th>Case No.</th>
                    <th>Patient</th>
                    <th>Status</th>
                    <th>Queue</th>
                    <th>Days in Stage</th>
                    <th>Pending Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stuckCases.length === 0 && (
                    <tr>
                      <td colSpan={6} className="case-table-empty">
                        No cases found.
                      </td>
                    </tr>
                  )}
                  {stuckCases.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          href={`/cases/${item.case_id}`}
                          className="inline-link"
                          style={{ color: "var(--accent-clay)", fontWeight: 600 }}
                        >
                          {item.case_number}
                        </Link>
                      </td>
                      <td>
                        <div className="table-patient">
                          <strong>{item.patient_name}</strong>
                          <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>
                            {item.ward_unit}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.73rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.03em",
                            color:
                              item.is_returned
                                ? "#9f2f4b"
                                : item.is_deficient
                                  ? "#b05a15"
                                  : "var(--ink-soft)",
                          }}
                        >
                          {item.sub_status ?? item.main_status}
                        </span>
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                        {QUEUE_LABELS[item.queueName]}
                      </td>
                      <td>
                        <strong
                          style={{
                            color:
                              item.days_in_stage >= 31
                                ? "#9f2f4b"
                                : item.days_in_stage >= 15
                                  ? "#b05a15"
                                  : item.days_in_stage >= 8
                                    ? "#9a6110"
                                    : "inherit",
                          }}
                        >
                          {item.days_in_stage}d
                        </strong>
                      </td>
                      <td
                        style={{ color: "var(--ink-soft)", fontSize: "0.84rem" }}
                      >
                        {item.pending_action}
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
              <h1>Could not load management data.</h1>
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
