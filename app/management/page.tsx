import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import {
  ApiError,
  getCurrentUser,
  getManagementAging,
  getManagementSummary,
  getQueue,
} from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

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
      ...prepQueue.items.map((i) => ({
        ...i,
        queueName: "preparation" as const,
      })),
      ...transmitQueue.items.map((i) => ({
        ...i,
        queueName: "transmittal" as const,
      })),
      ...monitorQueue.items.map((i) => ({
        ...i,
        queueName: "monitoring" as const,
      })),
    ]
      .sort((a, b) => b.days_in_stage - a.days_in_stage)
      .slice(0, 10);

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
          />
        </Suspense>

        <SidebarNav user={currentUser} activePage="management" />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="relative mb-[0.25rem] grid gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
            <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
            <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
              <div className="animate-[revealUp_520ms_ease_both]">
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Management
                </p>
                <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                  Pipeline overview.
                </h1>
                <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                  Queue health, aging, and longest-waiting cases across the
                  entire claims pipeline.
                </p>
              </div>
              <div className="flex flex-col gap-[0.85rem]">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.55rem",
                  }}
                >
                  <article className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                    <span>Active Cases</span>
                    <strong>{summary.total_active_cases}</strong>
                  </article>
                  <article className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                    <span>Delayed Cases</span>
                    <strong className="text-[#9f2f4b]">
                      {summary.total_delayed_cases}
                    </strong>
                  </article>
                </div>
              </div>
            </div>
          </section>

          {/* Queue Summary */}
          <section className="mt-4">
            <div className="section-head">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Queues
                </p>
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
                  className="rounded-[24px] border border-line bg-surface p-[1rem] [backdrop-filter:blur(14px)]"
                  style={{ textDecoration: "none" }}
                >
                  <p className="mb-[0.2rem] font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                    {QUEUE_LABELS[q.queue] ?? q.queue}
                  </p>
                  <h3
                    style={{
                      margin: "0 0 0.75rem",
                      fontSize: "2rem",
                      lineHeight: 1,
                    }}
                  >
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
                      <span
                        style={{ fontSize: "0.82rem", color: "var(--muted)" }}
                      >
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
                      <span
                        style={{ fontSize: "0.82rem", color: "var(--muted)" }}
                      >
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
                      <span
                        style={{ fontSize: "0.82rem", color: "var(--muted)" }}
                      >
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
          <section className="mt-4">
            <div className="section-head">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Aging
                </p>
                <h2>Days in stage</h2>
              </div>
              <p className="text-[0.84rem] text-muted">
                Generated{" "}
                {new Date(aging.generated_at).toLocaleTimeString("en-PH", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-[0.8rem] max-[1080px]:grid-cols-1">
              {/* Bucket breakdown */}
              <div className="rounded-[24px] border border-line bg-surface p-[1rem] [backdrop-filter:blur(14px)]">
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
                      <span style={{ fontSize: "0.86rem" }}>
                        {bucket.label}
                      </span>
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
              <div className="rounded-[24px] border border-line bg-surface p-[1rem] [backdrop-filter:blur(14px)]">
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
                <p className="mt-[0.9rem] text-[0.84rem] text-muted">
                  Delayed = more than 7 days in stage.
                </p>
              </div>
            </div>
          </section>

          {/* Stuck Cases */}
          <section className="mt-4">
            <div className="section-head">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Attention Required
                </p>
                <h2>Longest-waiting cases</h2>
              </div>
              <p className="text-[0.84rem] text-muted">
                Top 10 across all queues
              </p>
            </div>

            <div className="overflow-auto rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Case No.
                    </th>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Patient
                    </th>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Status
                    </th>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Queue
                    </th>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Days in Stage
                    </th>
                    <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                      Pending Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stuckCases.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-[0.64rem] py-[1.1rem] text-center text-muted"
                      >
                        No cases found.
                      </td>
                    </tr>
                  )}
                  {stuckCases.map((item) => (
                    <tr key={item.id}>
                      <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                        <Link
                          href={`/cases/${item.case_id}`}
                          className="inline-flex items-center gap-[0.35rem]"
                          style={{
                            color: "var(--accent-clay)",
                            fontWeight: 600,
                          }}
                        >
                          {item.case_number}
                        </Link>
                      </td>
                      <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                        <div className="table-patient">
                          <strong>{item.patient_name}</strong>
                          <span
                            style={{
                              color: "var(--muted)",
                              fontSize: "0.78rem",
                            }}
                          >
                            {item.ward_unit}
                          </span>
                        </div>
                      </td>
                      <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.73rem",
                            textTransform: "uppercase",
                            letterSpacing: "0.03em",
                            color: item.is_returned
                              ? "#9f2f4b"
                              : item.is_deficient
                                ? "#b05a15"
                                : "var(--ink-soft)",
                          }}
                        >
                          {item.sub_status ?? item.main_status}
                        </span>
                      </td>
                      <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                        {QUEUE_LABELS[item.queueName]}
                      </td>
                      <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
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
                        className="border-b border-line px-[0.64rem] py-[0.7rem] text-left"
                        style={{
                          color: "var(--ink-soft)",
                          fontSize: "0.84rem",
                        }}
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
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return (
      <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <section className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
          <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
          <div className="flex items-start gap-4">
            <AlertCircle size={18} />
            <div>
              <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                Error
              </p>
              <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                Could not load management data.
              </h1>
              <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                Verify API connection and login state, then retry.
              </p>
              <p className="text-ink-soft">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}
