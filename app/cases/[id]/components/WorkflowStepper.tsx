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
    <section className="detail-card workflow-stepper-card reveal-up">
      <p className="eyebrow">Workflow Progress</p>
      <p className="detail-subtitle">
        Current stage: <strong>{currentStageLabel}</strong>. Next:{" "}
        <strong>{detail.workflow.pending_action}</strong>
      </p>
      <div className="workflow-stepper">
        {WORKFLOW_STAGES.map((stage, index) => {
          const isCurrent = stage === normalizedMainStatus;
          const isDone = currentStageIndex >= 0 && index < currentStageIndex;
          return (
            <div
              key={stage}
              className={`workflow-step ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}`}
            >
              <span>{stage}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
