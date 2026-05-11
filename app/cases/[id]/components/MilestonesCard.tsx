import { formatDate, type CaseDetail } from "../lib";

export function MilestonesCard({ detail }: { detail: CaseDetail }) {
  const pairs = [
    ["Admission", formatDate(detail.milestones.admission_date)],
    ["Discharge", formatDate(detail.milestones.discharge_date)],
    ["PBEF Started", formatDate(detail.preparation.pbef_started_at)],
    ["PBEF Done", formatDate(detail.preparation.pbef_completed_at)],
    ["Completeness", formatDate(detail.preparation.completeness_checked_at)],
    ["Scanning", formatDate(detail.preparation.scanning_date)],
    ["Final Review", formatDate(detail.preparation.final_review_date)],
    ["Closure", formatDate(detail.milestones.closure_date)],
  ];

  return (
    <article className="detail-card reveal-up">
      <h2>Milestones</h2>
      <div className="detail-pairs detail-pairs-compact">
        {pairs.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </article>
  );
}
