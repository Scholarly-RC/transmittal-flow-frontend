"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  AuthUser,
  ManagementAging,
  ManagementSummary,
  Organization,
  QueueItem,
} from "@/lib/api";

type StuckCase = QueueItem & {
  queueName: "preparation" | "transmittal" | "monitoring";
};

type ManagementPageViewProps = {
  currentUser: AuthUser;
  aging: ManagementAging;
  summary: ManagementSummary;
  stuckCases: StuckCase[];
  organizations: Organization[];
  selectedOrganizationId?: string;
};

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

function getStageAgeColor(daysInStage: number): string {
  if (daysInStage >= 31) return "#9f2f4b";
  if (daysInStage >= 15) return "#b05a15";
  if (daysInStage >= 8) return "#9a6110";
  return "inherit";
}

function getStatusColor(item: StuckCase): string {
  if (item.is_returned) return "#9f2f4b";
  if (item.is_deficient) return "#b05a15";
  return "var(--ink-soft)";
}

function getQueueMetricColor(count: number, tone: "warn" | "alert" | "danger") {
  if (count <= 0) return "text-inherit";
  if (tone === "warn") return "text-[#9a6110]";
  if (tone === "alert") return "text-[#b05a15]";
  return "text-[#9f2f4b]";
}

function getDelayedCountColor(count: number) {
  return count > 0 ? "text-[#b05a15]" : "text-muted";
}

const QUEUE_LABELS: Record<string, string> = {
  preparation: "Preparation",
  transmittal: "Transmittal",
  monitoring: "Monitoring",
};

export function ManagementPageView({
  currentUser,
  aging,
  summary,
  stuckCases,
  organizations,
  selectedOrganizationId,
}: ManagementPageViewProps) {
  const router = useRouter();
  const isSuperadmin = currentUser.is_superadmin;
  const selectedOrganizationName = useMemo(
    () =>
      organizations.find((item) => item.id === selectedOrganizationId)?.name ??
      "Selected organization",
    [organizations, selectedOrganizationId],
  );
  const caseHrefSuffix =
    isSuperadmin && selectedOrganizationId
      ? `?organizationId=${encodeURIComponent(selectedOrganizationId)}`
      : "";

  return (
    <main className="min-w-0 w-full max-w-[1750px] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
      <section className="hero-panel mb-[0.25rem] grid gap-6">
        <div className="hero-accent-orb" />
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
          <div className="animate-[revealUp_520ms_ease_both]">
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Operations
            </p>
            <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
              Operations overview.
            </h1>
            <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
              Queue health, aging, and longest-waiting cases across the entire
              claims pipeline.
            </p>
            {isSuperadmin && selectedOrganizationId ? (
              <p className="mt-[0.8rem] font-mono text-[0.74rem] tracking-[0.04em] text-muted uppercase">
                Viewing {selectedOrganizationName}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-[0.85rem]">
            {isSuperadmin ? (
              <div className="grid gap-1 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                <span className="font-mono text-[0.72rem] tracking-[0.04em] text-muted uppercase">
                  Organization
                </span>
                <Select
                  value={selectedOrganizationId}
                  onValueChange={(nextValue) => {
                    const params = new URLSearchParams();
                    if (nextValue) {
                      params.set("organizationId", nextValue);
                    }
                    const query = params.toString();
                    router.replace(
                      query ? `/operations?${query}` : "/operations",
                    );
                  }}
                  disabled={organizations.length === 0}
                >
                  <SelectTrigger className="h-[2.45rem] rounded-[12px] border border-line bg-panel-strong">
                    <SelectValue placeholder="Select organization" />
                  </SelectTrigger>
                  <SelectContent>
                    {organizations.map((organization) => (
                      <SelectItem key={organization.id} value={organization.id}>
                        {organization.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-[0.55rem]">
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

      <section className="mt-4">
        <div className="section-head">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Queues
            </p>
            <h2>Stage breakdown</h2>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-[0.8rem] max-[1320px]:grid-cols-2 max-[840px]:grid-cols-1">
          {summary.queues.map((q) => (
            <div
              key={q.queue}
              className="rounded-[24px] border border-line bg-surface p-[1rem] no-underline [backdrop-filter:blur(14px)]"
            >
              <p className="mb-[0.2rem] font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                {QUEUE_LABELS[q.queue] ?? q.queue}
              </p>
              <h3 className="mb-[0.75rem] text-[2rem] leading-none">
                {q.total_cases}
                <span className="ml-[0.4rem] font-mono text-[0.78rem] font-normal text-muted">
                  cases
                </span>
              </h3>
              <div className="aging-list mt-0">
                <div className="aging-row py-[0.35rem]">
                  <span className="text-[0.82rem] text-muted">Delayed</span>
                  <strong
                    className={`text-[0.9rem] ${getQueueMetricColor(q.delayed_cases, "warn")}`}
                  >
                    {q.delayed_cases}
                  </strong>
                </div>
                <div className="aging-row py-[0.35rem]">
                  <span className="text-[0.82rem] text-muted">Deficient</span>
                  <strong
                    className={`text-[0.9rem] ${getQueueMetricColor(q.deficient_cases, "alert")}`}
                  >
                    {q.deficient_cases}
                  </strong>
                </div>
                <div className="aging-row border-b-0 py-[0.35rem]">
                  <span className="text-[0.82rem] text-muted">Returned</span>
                  <strong
                    className={`text-[0.9rem] ${getQueueMetricColor(q.returned_cases, "danger")}`}
                  >
                    {q.returned_cases}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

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
          <div className="rounded-[24px] border border-line bg-surface p-[1rem] [backdrop-filter:blur(14px)]">
            <h3>All queues</h3>
            <div className="aging-list">
              {aging.buckets.map((bucket) => (
                <div
                  key={bucket.label}
                  className="aging-row rounded-[8px] border border-transparent px-[0.6rem] py-[0.55rem]"
                  style={{
                    background: agingBg(bucket.min_days),
                    border: `1px solid ${bucket.count > 0 && bucket.min_days >= 8 ? "rgba(0,0,0,0.06)" : "transparent"}`,
                  }}
                >
                  <span className="text-[0.86rem]">{bucket.label}</span>
                  <strong
                    className="text-[1.05rem]"
                    style={{ color: agingColor(bucket.min_days) }}
                  >
                    {bucket.count}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] border border-line bg-surface p-[1rem] [backdrop-filter:blur(14px)]">
            <h3>Delayed by queue</h3>
            <div className="aging-list">
              {Object.entries(aging.delayed_by_queue).map(([queue, count]) => (
                <div
                  key={queue}
                  className="aging-row rounded-[8px] border border-transparent px-[0.6rem] py-[0.55rem] no-underline transition-colors"
                  style={{
                    background:
                      count > 0 ? "rgba(201,109,69,0.06)" : "transparent",
                  }}
                >
                  <span className="text-[0.86rem]">
                    {QUEUE_LABELS[queue] ?? queue}
                  </span>
                  <strong
                    className={`text-[1.05rem] ${getDelayedCountColor(count)}`}
                  >
                    {count}
                  </strong>
                </div>
              ))}
            </div>
            <p className="mt-[0.9rem] text-[0.84rem] text-muted">
              Delayed = more than 7 days in stage.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="section-head">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Attention Required
            </p>
            <h2>Longest-waiting cases</h2>
          </div>
          <p className="text-[0.84rem] text-muted">Top 10 across all queues</p>
        </div>

        <div className="min-w-0 overflow-auto rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <Table className="w-full border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Case No.
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Patient
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Status
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Queue
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Days in Stage
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Pending Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stuckCases.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="px-[0.64rem] py-[1.1rem] text-center text-muted"
                  >
                    No cases found.
                  </TableCell>
                </TableRow>
              )}
              {stuckCases.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <Link
                      href={`/cases/${item.case_id}${caseHrefSuffix}`}
                      className="inline-flex items-center gap-[0.35rem] font-semibold text-accent-clay"
                    >
                      {item.case_number}
                    </Link>
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <div className="table-patient">
                      <strong>{item.patient_name}</strong>
                      <span className="text-[0.78rem] text-muted">
                        {item.ward_unit}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <span
                      className="font-mono text-[0.73rem] tracking-[0.03em] uppercase"
                      style={{ color: getStatusColor(item) }}
                    >
                      {item.sub_status ?? item.main_status}
                    </span>
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                    {QUEUE_LABELS[item.queueName]}
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <strong
                      style={{ color: getStageAgeColor(item.days_in_stage) }}
                    >
                      {item.days_in_stage}d
                    </strong>
                  </TableCell>
                  <TableCell
                    className="border-b border-line px-[0.64rem] py-[0.7rem] text-left"
                    style={{ color: "var(--ink-soft)" }}
                  >
                    <span className="text-[0.84rem]">
                      {item.pending_action}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
}
