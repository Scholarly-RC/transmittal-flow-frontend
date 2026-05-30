import type { CaseDetail } from "../lib";

export function WorkflowCard({ detail }: { detail: CaseDetail }) {
  const nextRequiredRole = detail.workflow.current_owner_role;
  const nextRequiredAction = detail.workflow.pending_action;

  return (
    <article className="rounded-[24px] border border-line bg-[linear-gradient(180deg,rgba(255,245,234,0.95),rgba(255,250,241,0.9))] p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
      <h2>Workflow Guidance</h2>
      <p className="text-ink-soft">
        Clear owner and next step for the current case stage.
      </p>
      <div className="mt-[0.6rem] mb-[0.8rem] grid grid-cols-2 gap-[0.45rem] max-[1080px]:grid-cols-1">
        <div className="rounded-[10px] border border-dashed border-line bg-[rgba(255,255,255,0.5)] px-[0.56rem] py-[0.48rem]">
          <span className="block font-mono text-[0.72rem] text-muted uppercase">
            Current Status
          </span>
          <strong>
            {detail.workflow.sub_status || detail.workflow.main_status}
          </strong>
        </div>
        <div className="rounded-[10px] border border-dashed border-line bg-[rgba(255,255,255,0.5)] px-[0.56rem] py-[0.48rem]">
          <span className="block font-mono text-[0.72rem] text-muted uppercase">
            Current Owner Role
          </span>
          <strong>{detail.workflow.current_owner_role}</strong>
        </div>
        <div className="rounded-[10px] border border-dashed border-line bg-[rgba(255,255,255,0.5)] px-[0.56rem] py-[0.48rem]">
          <span className="block font-mono text-[0.72rem] text-muted uppercase">
            Next Required Action
          </span>
          <strong>{nextRequiredAction}</strong>
        </div>
        <div className="rounded-[10px] border border-dashed border-line bg-[rgba(255,255,255,0.5)] px-[0.56rem] py-[0.48rem]">
          <span className="block font-mono text-[0.72rem] text-muted uppercase">
            Next Required Role
          </span>
          <strong>{nextRequiredRole}</strong>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Owner
          </span>
          <strong>{detail.workflow.current_owner_role}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Queue
          </span>
          <strong>{detail.progress.queue}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Returned
          </span>
          <strong>{detail.workflow.is_returned ? "Yes" : "No"}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Deficient
          </span>
          <strong>{detail.workflow.is_deficient ? "Yes" : "No"}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Batch Ref
          </span>
          <strong>{detail.preparation.batch_reference || "--"}</strong>
        </div>
        <div>
          <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
            Follow-up Owner
          </span>
          <strong>{detail.follow_up.assigned_owner}</strong>
        </div>
      </div>
      {detail.workflow.remarks ? (
        <p className="mt-[0.85rem] rounded-[14px] border border-line bg-panel-muted p-[0.8rem] text-ink-soft">
          Latest remark: {detail.workflow.remarks}
        </p>
      ) : null}
      {detail.workflow.return_reason ? (
        <p className="mt-[0.85rem] rounded-[14px] border border-line bg-[rgba(255,241,230,0.88)] p-[0.8rem] text-ink-soft">
          Return reason: {detail.workflow.return_reason}
        </p>
      ) : null}
      {detail.workflow.deficiency_reason ? (
        <p className="mt-[0.85rem] rounded-[14px] border border-line bg-[rgba(255,236,239,0.92)] p-[0.8rem] text-ink-soft">
          Deficiency: {detail.workflow.deficiency_reason}
        </p>
      ) : null}
    </article>
  );
}
