import {
  AlertCircle,
  ArrowRight,
  Clock3,
  FileCheck2,
  LogOut,
  ReceiptText,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ApiError,
  apiBaseUrl,
  type DashboardQueueFilters,
  getCurrentUser,
  getDashboardData,
  type QueueItem,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function formatDate(value: string | null) {
  if (!value) return "--";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function queueTone(item: QueueItem) {
  if (item.is_returned) return "queue-card queue-card-returned";
  if (item.has_deficiency_flag || item.is_deficient)
    return "queue-card queue-card-deficient";
  return "queue-card";
}

function toTitle(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function firstValue(input: string | string[] | undefined) {
  if (Array.isArray(input)) return input[0];
  return input;
}

function normalizeLimit(limitRaw: string | undefined) {
  const parsed = limitRaw ? Number(limitRaw) : 8;
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 50 ? parsed : 8;
}

type QueuePrefix = "pre" | "trn" | "mon";

type DashboardQueryParams = Record<string, string | string[] | undefined>;

function copyFromQuery(value: string | string[] | undefined, fallback = "") {
  const raw = firstValue(value);
  if (!raw) return fallback;
  return decodeURIComponent(raw.replace(/\+/g, " "));
}

function readQueueFilters(
  params: DashboardQueryParams,
  prefix: QueuePrefix,
): DashboardQueueFilters {
  const search = firstValue(params[`${prefix}_q`])?.trim() || undefined;
  const owner = firstValue(params[`${prefix}_owner`])?.trim() || undefined;
  const sortRaw = firstValue(params[`${prefix}_sort`]);
  const orderRaw = firstValue(params[`${prefix}_order`]);
  const limitRaw = firstValue(params[`${prefix}_limit`]);

  return {
    search,
    owner,
    sort: sortRaw === "last_updated_at" ? "last_updated_at" : "days_in_stage",
    order: orderRaw === "asc" ? "asc" : "desc",
    limit: normalizeLimit(limitRaw),
  };
}

function buildQueueQueryEntries(
  prefix: QueuePrefix,
  filters: DashboardQueueFilters,
) {
  const entries: Array<{ name: string; value: string }> = [
    { name: `${prefix}_sort`, value: filters.sort ?? "days_in_stage" },
    { name: `${prefix}_order`, value: filters.order ?? "desc" },
    { name: `${prefix}_limit`, value: String(filters.limit ?? 8) },
  ];

  if (filters.search)
    entries.push({ name: `${prefix}_q`, value: filters.search });
  if (filters.owner)
    entries.push({ name: `${prefix}_owner`, value: filters.owner });

  return entries;
}

function buildResetHref(
  prefixToReset: QueuePrefix,
  allFilters: Record<QueuePrefix, DashboardQueueFilters>,
) {
  const searchParams = new URLSearchParams();

  for (const prefix of ["pre", "trn", "mon"] as const) {
    if (prefix === prefixToReset) continue;
    for (const entry of buildQueueQueryEntries(prefix, allFilters[prefix])) {
      searchParams.set(entry.name, entry.value);
    }
  }

  const queryString = searchParams.toString();
  return queryString ? `/?${queryString}` : "/";
}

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

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<DashboardQueryParams>;
}) {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  const params = await searchParams;
  const noticeMessage = copyFromQuery(params.notice);
  const errorMessage = copyFromQuery(params.error);
  const queueFiltersByPrefix: Record<QueuePrefix, DashboardQueueFilters> = {
    pre: readQueueFilters(params, "pre"),
    trn: readQueueFilters(params, "trn"),
    mon: readQueueFilters(params, "mon"),
  };

  try {
    const currentUser = await getCurrentUser(token);
    const {
      summary,
      preparationQueue,
      transmittalQueue,
      monitoringQueue,
      cases,
      managementAging,
      managementSummary,
    } = await getDashboardData(token, {
      preparation: queueFiltersByPrefix.pre,
      transmittal: queueFiltersByPrefix.trn,
      monitoring: queueFiltersByPrefix.mon,
    });

    const summaryCards = [
      {
        label: "Active Claims",
        value: summary.all_active_claims,
        accent: "slate",
      },
      {
        label: "Ready For Transmittal",
        value: summary.ready_for_transmittal_cases,
        accent: "amber",
      },
      {
        label: "Returned Claims",
        value: summary.returned_claims,
        accent: "rose",
      },
      {
        label: "Closed Claims",
        value: summary.closed_claims,
        accent: "emerald",
      },
    ];

    const queueSections = [
      {
        key: "preparation",
        prefix: "pre",
        name: "Preparation Queue",
        icon: Clock3,
        description: "Cases requiring claims preparation or correction action.",
        items: preparationQueue.items,
      },
      {
        key: "transmittal",
        prefix: "trn",
        name: "Transmittal Queue",
        icon: ReceiptText,
        description:
          "Cases cleared for submission and awaiting transmittal activity.",
        items: transmittalQueue.items,
      },
      {
        key: "monitoring",
        prefix: "mon",
        name: "Monitoring Queue",
        icon: FileCheck2,
        description:
          "Submitted claims pending PHIC status, payment, or closure updates.",
        items: monitoringQueue.items,
      },
    ] as const;

    const queueBreakdown = [
      { queue: "preparation", total_cases: 0 },
      { queue: "transmittal", total_cases: 0 },
      { queue: "monitoring", total_cases: 0 },
    ].map((fallback) => {
      const found = managementSummary.queues.find(
        (queue) => queue.queue === fallback.queue,
      );
      return (
        found ?? {
          ...fallback,
          delayed_cases: 0,
          deficient_cases: 0,
          returned_cases: 0,
        }
      );
    });

    return (
      <main className="dashboard-shell">
        <section className="hero-panel dashboard-hero">
          <div className="hero-panel-inner">
            <div className="hero-copy reveal-up">
              <p className="eyebrow">PhilHealth Claims Monitoring</p>
              <h1>Daily claims command view.</h1>
              <p className="hero-description">
                Operations summary, queue pressure, and management metrics are
                synced from the current backend contract.
              </p>
            </div>
            <div className="hero-side reveal-up delay-1">
              <div className="hero-chip-row">
                <div className="hero-chip">API {apiBaseUrl}</div>
                <Badge variant="outline" className="hero-badge">
                  {currentUser.role}
                </Badge>
              </div>
              <div className="hero-user-row">
                <span>
                  Signed in as{" "}
                  <strong>{currentUser.name || currentUser.username}</strong>
                </span>
                <div className="hero-user-actions">
                  <Button asChild size="sm" className="create-case-link">
                    <Link href="/cases/new">Create Case</Link>
                  </Button>
                  <form action={logoutAction}>
                    <button type="submit" className="logout-button">
                      <LogOut size={14} /> Sign out
                    </button>
                  </form>
                </div>
              </div>
              {noticeMessage ? (
                <p className="status-message notice">{noticeMessage}</p>
              ) : null}
              {errorMessage ? (
                <p className="status-message error">{errorMessage}</p>
              ) : null}
              <div className="hero-metric-grid">
                {summaryCards.map((card) => (
                  <Card
                    key={card.label}
                    className={`metric-card metric-card-${card.accent} !gap-0 !shadow-none`}
                  >
                    <span>{card.label}</span>
                    <strong>{card.value}</strong>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Operational Queues</p>
              <h2>Pending work by team</h2>
            </div>
          </div>
          <div className="queue-grid">
            {queueSections.map((section) => {
              const thisFilters = queueFiltersByPrefix[section.prefix];

              return (
                <section key={section.name} className="queue-column reveal-up">
                  <div className="queue-header">
                    <span className="queue-header-icon" aria-hidden="true">
                      <section.icon size={20} strokeWidth={2.2} />
                    </span>
                    <div>
                      <h3>{section.name}</h3>
                      <p>{section.description}</p>
                    </div>
                    <Badge variant="outline" className="queue-count-badge">
                      {section.items.length}
                    </Badge>
                  </div>

                  <form
                    className="queue-inline-filter"
                    aria-label={`${section.name} filters`}
                  >
                    <div className="queue-inline-filter-grid">
                      <Input
                        type="search"
                        name={`${section.prefix}_q`}
                        defaultValue={thisFilters.search ?? ""}
                        placeholder="Search case / patient"
                        aria-label={`${section.name} search`}
                        className="queue-search-input"
                      />
                      <select
                        name={`${section.prefix}_owner`}
                        defaultValue={thisFilters.owner ?? ""}
                        aria-label={`${section.name} owner`}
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
                        name={`${section.prefix}_sort`}
                        defaultValue={thisFilters.sort ?? "days_in_stage"}
                        aria-label={`${section.name} sort`}
                        className="queue-filter-select queue-filter-sort"
                      >
                        <option value="days_in_stage">Days in stage</option>
                        <option value="last_updated_at">Last updated</option>
                      </select>
                      <select
                        name={`${section.prefix}_order`}
                        defaultValue={thisFilters.order ?? "desc"}
                        aria-label={`${section.name} order`}
                        className="queue-filter-select queue-filter-order"
                      >
                        <option value="desc">Descending</option>
                        <option value="asc">Ascending</option>
                      </select>
                      <select
                        name={`${section.prefix}_limit`}
                        defaultValue={String(thisFilters.limit ?? 8)}
                        aria-label={`${section.name} limit`}
                        className="queue-filter-select queue-filter-limit"
                      >
                        <option value="5">5 rows</option>
                        <option value="8">8 rows</option>
                        <option value="12">12 rows</option>
                      </select>
                    </div>

                    {(["pre", "trn", "mon"] as const)
                      .filter((prefix) => prefix !== section.prefix)
                      .flatMap((prefix) =>
                        buildQueueQueryEntries(
                          prefix,
                          queueFiltersByPrefix[prefix],
                        ),
                      )
                      .map((entry) => (
                        <input
                          key={`${entry.name}:${entry.value}`}
                          type="hidden"
                          name={entry.name}
                          value={entry.value}
                        />
                      ))}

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
                        <Link
                          href={buildResetHref(
                            section.prefix,
                            queueFiltersByPrefix,
                          )}
                        >
                          Reset
                        </Link>
                      </Button>
                    </div>
                  </form>

                  <div className="queue-list">
                    {section.items.length === 0 ? (
                      <div className="empty-card">No cases in this queue.</div>
                    ) : (
                      section.items.map((item) => (
                        <Link
                          key={item.id}
                          href={`/cases/${item.case_id}`}
                          className={queueTone(item)}
                        >
                          <div className="queue-card-top">
                            <span className="case-code">
                              {item.case_number}
                            </span>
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
              );
            })}
          </div>
        </section>

        <section className="section-block">
          <div className="section-head section-head-meta">
            <div>
              <p className="eyebrow">Management Monitoring</p>
              <h2>Delay and queue pressure</h2>
            </div>
            <p className="meta-copy">
              Generated {formatDate(managementAging.generated_at)}
            </p>
          </div>

          <div className="management-grid reveal-up">
            <Card className="detail-card management-card !gap-0 !shadow-none">
              <h3>Aging Buckets</h3>
              <div className="aging-list">
                {managementAging.buckets.map((bucket) => (
                  <div key={bucket.label} className="aging-row">
                    <span>{bucket.label}</span>
                    <strong>{bucket.count}</strong>
                  </div>
                ))}
              </div>
              <p className="meta-copy">
                Delayed: <strong>{managementAging.delayed_cases}</strong> /{" "}
                {managementAging.total_active_cases}
              </p>
            </Card>

            <Card className="detail-card management-card !gap-0 !shadow-none">
              <h3>Queue Breakdown</h3>
              <div className="aging-list">
                {queueBreakdown.map((queue) => (
                  <div key={queue.queue} className="aging-row">
                    <span>{toTitle(queue.queue)}</span>
                    <strong>{queue.total_cases}</strong>
                  </div>
                ))}
              </div>
              <p className="meta-copy">
                Delayed total:{" "}
                <strong>{managementSummary.total_delayed_cases}</strong>
              </p>
            </Card>
          </div>
        </section>

        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Case Register</p>
              <h2>Recent cases</h2>
            </div>
          </div>
          <div className="case-table-wrap reveal-up">
            <Table className="case-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Case</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="case-table-empty">
                      No recent cases to display.
                    </TableCell>
                  </TableRow>
                ) : (
                  cases.items.slice(0, 12).map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.case_number}</TableCell>
                      <TableCell>
                        <div className="table-patient">
                          <strong>{item.patient_name}</strong>
                          <span>{item.attending_physician}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.sub_status || item.main_status}
                      </TableCell>
                      <TableCell>{item.current_owner_role}</TableCell>
                      <TableCell>
                        {formatDate(item.discharge_date || item.admission_date)}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/cases/${item.id}`}
                          className="inline-link"
                        >
                          Open <ArrowRight size={14} />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </section>
      </main>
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
                Verify API connection and login state, then retry. Current
                target: <code>{apiBaseUrl}</code>
              </p>
              <p className="error-detail">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}
