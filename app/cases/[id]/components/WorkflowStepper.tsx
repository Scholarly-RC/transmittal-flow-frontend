import { type CaseDetail, WORKFLOW_STAGES } from "../lib";

export function WorkflowStepper({ detail }: { detail: CaseDetail }) {
  const currentStageIndex = WORKFLOW_STAGES.indexOf(
    detail.workflow.main_status,
  );

  return (
    <section className="detail-card workflow-stepper-card reveal-up">
      <p className="eyebrow">Workflow Progress</p>
      <div className="workflow-stepper">
        {WORKFLOW_STAGES.map((stage, index) => {
          const isCurrent = stage === detail.workflow.main_status;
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
