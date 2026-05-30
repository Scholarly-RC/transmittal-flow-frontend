import { type CaseDetail, formatDate } from "../lib";

export function MonitoringCard({ detail }: { detail: CaseDetail }) {
  return (
    <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
      <h2>Monitoring</h2>
      <div className="grid grid-cols-2 gap-[0.85rem] max-[720px]:grid-cols-1">
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Date Transmitted
          </span>
          <strong>{formatDate(detail.monitoring.date_transmitted)}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Latest Status
          </span>
          <strong>{detail.monitoring.latest_status || "--"}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Status Date
          </span>
          <strong>{formatDate(detail.monitoring.latest_status_date)}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Next Follow Up
          </span>
          <strong>{detail.monitoring.next_follow_up_action}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Approval Date
          </span>
          <strong>{formatDate(detail.monitoring.approval_date)}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Payment Date
          </span>
          <strong>{formatDate(detail.monitoring.payment_date)}</strong>
        </div>
      </div>
    </article>
  );
}
