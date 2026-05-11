import type { CaseDetail } from "../lib";

export function CaseHeader({ detail }: { detail: CaseDetail }) {
  return (
    <section className="detail-hero reveal-up">
      <div>
        <p className="eyebrow">Case detail</p>
        <h1>{detail.case.patient_name}</h1>
        <p className="detail-subtitle">{detail.case.case_number}</p>
      </div>
      <div className="detail-status-card">
        <span>{detail.workflow.main_status}</span>
        <strong>{detail.workflow.sub_status || "No sub-status"}</strong>
        <p>{detail.workflow.pending_action}</p>
      </div>
    </section>
  );
}
