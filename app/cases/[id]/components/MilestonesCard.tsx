import { type CaseDetail, formatDate } from "../lib";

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
    <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
      <h2>Milestones</h2>
      <div className="grid grid-cols-2 gap-[0.85rem] max-[720px]:grid-cols-1">
        {pairs.map(([label, value]) => (
          <div key={label}>
            <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
              {label}
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </article>
  );
}
