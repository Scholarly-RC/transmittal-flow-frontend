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
    <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
      <h2>Case Snapshot</h2>
      <div className="grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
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
