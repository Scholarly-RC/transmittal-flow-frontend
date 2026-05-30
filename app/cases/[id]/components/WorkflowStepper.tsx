import { type CaseDetail, WORKFLOW_STAGES } from "../lib";

export function WorkflowStepper({ detail }: { detail: CaseDetail }) {
  const normalizedMainStatus = WORKFLOW_STAGES.includes(
    detail.workflow.main_status as (typeof WORKFLOW_STAGES)[number],
  )
    ? (detail.workflow.main_status as (typeof WORKFLOW_STAGES)[number])
    : null;
  const currentStageIndex = WORKFLOW_STAGES.indexOf(
    normalizedMainStatus ?? WORKFLOW_STAGES[0],
  );
  const currentStageLabel =
    detail.workflow.sub_status || detail.workflow.main_status;

  return (
    <section className="mt-[0.9rem] rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
      <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
        Workflow Progress
      </p>
      <p className="text-ink-soft">
        Current stage: <strong>{currentStageLabel}</strong>. Next:{" "}
        <strong>{detail.workflow.pending_action}</strong>
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-[0.45rem]">
        {WORKFLOW_STAGES.map((stage, index) => {
          const isCurrent = stage === normalizedMainStatus;
          const isDone = currentStageIndex >= 0 && index < currentStageIndex;
          return (
            <div
              key={stage}
              className={`rounded-[10px] border border-line bg-[rgba(255,255,255,0.62)] px-[0.58rem] py-[0.46rem] ${isDone ? "border-[rgba(84,125,73,0.45)] bg-[rgba(217,236,209,0.72)]" : ""} ${isCurrent ? "border-[rgba(64,100,56,0.62)] bg-[rgba(201,228,191,0.88)]" : ""}`}
            >
              <span
                className={`font-mono text-[0.72rem] uppercase ${isCurrent ? "font-bold text-[#2f4529]" : "text-ink-soft"}`}
              >
                {stage}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
