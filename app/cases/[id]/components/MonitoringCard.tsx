import { formatDate, type CaseDetail } from "../lib";

export function MonitoringCard({ detail }: { detail: CaseDetail }) {
  return (
    <article className="detail-card reveal-up">
      <h2>Monitoring</h2>
      <div className="detail-pairs detail-pairs-compact">
        <div>
          <span>Date Transmitted</span>
          <strong>{formatDate(detail.monitoring.date_transmitted)}</strong>
        </div>
        <div>
          <span>Latest Status</span>
          <strong>{detail.monitoring.latest_status || "--"}</strong>
        </div>
        <div>
          <span>Status Date</span>
          <strong>{formatDate(detail.monitoring.latest_status_date)}</strong>
        </div>
        <div>
          <span>Next Follow Up</span>
          <strong>{detail.monitoring.next_follow_up_action}</strong>
        </div>
        <div>
          <span>Approval Date</span>
          <strong>{formatDate(detail.monitoring.approval_date)}</strong>
        </div>
        <div>
          <span>Payment Date</span>
          <strong>{formatDate(detail.monitoring.payment_date)}</strong>
        </div>
      </div>
    </article>
  );
}
