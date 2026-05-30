import type { CaseDetail } from "../lib";

export function CaseHeader({ detail }: { detail: CaseDetail }) {
  return (
    <section className="relative grid grid-cols-[1.1fr_0.9fr] gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-6 shadow-[var(--shadow)] animate-[revealUp_520ms_ease_both] max-[1080px]:grid-cols-1 max-[720px]:rounded-[22px]">
      <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
      <div>
        <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
          Case detail
        </p>
        <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
          {detail.case.patient_name}
        </h1>
        <p className="text-ink-soft">{detail.case.case_number}</p>
      </div>
      <div className="grid gap-[0.35rem] self-start rounded-[24px] border border-line bg-surface p-[1.1rem] [backdrop-filter:blur(14px)]">
        <span className="font-mono text-[0.76rem] text-muted uppercase">
          {detail.workflow.main_status}
        </span>
        <strong className="text-[1rem] leading-[1.2]">
          {detail.workflow.sub_status || "No sub-status"}
        </strong>
        <p className="mt-[0.2rem] text-ink-soft">
          {detail.workflow.pending_action}
        </p>
      </div>
    </section>
  );
}
