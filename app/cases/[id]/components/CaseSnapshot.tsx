import type { CaseDetail } from "../lib";

export function CaseSnapshot({ detail }: { detail: CaseDetail }) {
  const pairs = [
    ["Patient ID", detail.case.patient_id],
    ["PhilHealth PIN", detail.case.philhealth_pin],
    ["Membership", detail.case.membership_category],
    ["Eligibility", detail.case.initial_eligibility_check],
    ["Physician", detail.case.attending_physician],
    ["Ward", detail.case.ward_unit],
  ];

  return (
    <article className="detail-card reveal-up">
      <h2>Case Snapshot</h2>
      <div className="detail-pairs">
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
