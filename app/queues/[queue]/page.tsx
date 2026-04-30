import { Clock3 } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, getCurrentUser, getQueue, type QueueItem } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

type QueueSlug = "preparation" | "transmittal" | "monitoring";
type QueueQueryParams = Record<string, string | string[] | undefined>;

const OWNER_OPTIONS = [
  "REGISTRATION",
  "WARD",
  "BILLING",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "LIAISON",
  "MONITORING",
  "MANAGEMENT",
] as const;

const QUEUE_META: Record<
  QueueSlug,
  { title: string; description: string; path: string }
> = {
  preparation: {
    title: "Preparation Queue",
    description: "Cases requiring claims preparation or correction action.",
    path: "/queues/preparation",
  },
  transmittal: {
    title: "Transmittal Queue",
    description:
      "Cases cleared for submission and awaiting transmittal activity.",
    path: "/queues/transmittal",
  },
  monitoring: {
    title: "Monitoring Queue",
    description:
      "Submitted claims pending PHIC status, payment, or closure updates.",
    path: "/queues/monitoring",
  },
};

function firstValue(input: string | string[] | undefined) {
  if (Array.isArray(input)) return input[0];
  return input;
}

function normalizeLimit(limitRaw: string | undefined) {
  const parsed = limitRaw ? Number(limitRaw) : 8;
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 50 ? parsed : 8;
}

function queueTone(item: QueueItem) {
  if (item.is_returned) return "queue-card queue-card-returned";
  if (item.has_deficiency_flag || item.is_deficient)
    return "queue-card queue-card-deficient";
  return "queue-card";
}

export default async function QueuePage({
  params,
  searchParams,
}: {
  params: Promise<{ queue: string }>;
  searchParams: Promise<QueueQueryParams>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { queue } = await params;
  if (!(queue in QUEUE_META)) notFound();

  const queueSlug = queue as QueueSlug;
  const queueMeta = QUEUE_META[queueSlug];
  const query = await searchParams;

  const filters = {
    search: firstValue(query.q)?.trim() || undefined,
    owner: firstValue(query.owner)?.trim() || undefined,
    sort:
      firstValue(query.sort) === "last_updated_at"
        ? "last_updated_at"
        : ("days_in_stage" as const),
    order:
      firstValue(query.order) === "asc" ? ("asc" as const) : ("desc" as const),
    limit: normalizeLimit(firstValue(query.limit)),
  };

  try {
    const currentUser = await getCurrentUser(token);
    const queueData = await getQueue(queueSlug, token, filters);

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
              <Link
                href="/queues/preparation"
                className={`sidebar-sublink ${queueSlug === "preparation" ? "sidebar-sublink-active" : ""}`}
              >
                Preparation
              </Link>
              <Link
                href="/queues/transmittal"
                className={`sidebar-sublink ${queueSlug === "transmittal" ? "sidebar-sublink-active" : ""}`}
              >
                Transmittal
              </Link>
              <Link
                href="/queues/monitoring"
                className={`sidebar-sublink ${queueSlug === "monitoring" ? "sidebar-sublink-active" : ""}`}
              >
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
                <p className="eyebrow">Operational Queue</p>
                <h1>{queueMeta.title}</h1>
                <p className="meta-copy">{queueMeta.description}</p>
              </div>
            </div>

            <section className="queue-column reveal-up">
              <div className="queue-header">
                <span className="queue-header-icon" aria-hidden="true">
                  <Clock3 size={20} strokeWidth={2.2} />
                </span>
                <div>
                  <h3>{queueMeta.title}</h3>
                  <p>{queueMeta.description}</p>
                </div>
              </div>

              <details className="filter-panel" open>
                <summary>Filters</summary>
                <form
                  className="queue-inline-filter"
                  aria-label={`${queueMeta.title} filters`}
                >
                  <div className="queue-inline-filter-grid">
                    <Input
                      type="search"
                      name="q"
                      defaultValue={filters.search ?? ""}
                      placeholder="Search case / patient"
                      aria-label={`${queueMeta.title} search`}
                      className="queue-search-input"
                    />
                    <select
                      name="owner"
                      defaultValue={filters.owner ?? ""}
                      aria-label={`${queueMeta.title} owner`}
                      className="queue-filter-select queue-filter-owner"
                    >
                      <option value="">All owners</option>
                      {OWNER_OPTIONS.map((owner) => (
                        <option key={owner} value={owner}>
                          {owner}
                        </option>
                      ))}
                    </select>
                    <select
                      name="sort"
                      defaultValue={filters.sort}
                      aria-label={`${queueMeta.title} sort`}
                      className="queue-filter-select queue-filter-sort"
                    >
                      <option value="days_in_stage">Days in stage</option>
                      <option value="last_updated_at">Last updated</option>
                    </select>
                    <select
                      name="order"
                      defaultValue={filters.order}
                      aria-label={`${queueMeta.title} order`}
                      className="queue-filter-select queue-filter-order"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                    <select
                      name="limit"
                      defaultValue={String(filters.limit)}
                      aria-label={`${queueMeta.title} limit`}
                      className="queue-filter-select queue-filter-limit"
                    >
                      <option value="5">5 rows</option>
                      <option value="8">8 rows</option>
                      <option value="12">12 rows</option>
                    </select>
                  </div>

                  <div className="queue-inline-filter-actions">
                    <Button
                      type="submit"
                      size="sm"
                      className="queue-apply-button"
                    >
                      Apply
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="reset-link"
                    >
                      <Link href={queueMeta.path}>Reset</Link>
                    </Button>
                  </div>
                </form>
              </details>

              <div className="queue-list">
                {queueData.items.length === 0 ? (
                  <div className="empty-card">No cases in this queue.</div>
                ) : (
                  queueData.items.map((item) => (
                    <Link
                      key={item.id}
                      href={`/cases/${item.case_id}`}
                      className={queueTone(item)}
                    >
                      <div className="queue-card-top">
                        <span className="case-code">{item.case_number}</span>
                        <span className="case-state">
                          {item.sub_status || item.main_status}
                        </span>
                      </div>
                      <strong>{item.patient_name}</strong>
                      <p>{item.pending_action}</p>
                      <div className="queue-meta">
                        <span>{item.owner}</span>
                        <span>{item.days_in_stage}d in stage</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </section>
          </section>
        </main>
      </div>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}
