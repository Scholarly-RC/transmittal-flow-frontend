import type { CaseDetail } from "../lib";

export function WorkflowCard({ detail }: { detail: CaseDetail }) {
  const nextRequiredRole = detail.workflow.current_owner_role;
  const nextRequiredAction = detail.workflow.pending_action;

  return (
    <article className="detail-card accent-card reveal-up">
      <h2>Workflow Guidance</h2>
      <p className="detail-subtitle">
        Clear owner and next step for the current case stage.
      </p>
      <div className="guidance-grid">
        <div>
          <span>Current Status</span>
          <strong>
            {detail.workflow.sub_status || detail.workflow.main_status}
          </strong>
        </div>
        <div>
          <span>Current Owner Role</span>
          <strong>{detail.workflow.current_owner_role}</strong>
        </div>
        <div>
          <span>Next Required Action</span>
          <strong>{nextRequiredAction}</strong>
        </div>
        <div>
          <span>Next Required Role</span>
          <strong>{nextRequiredRole}</strong>
        </div>
      </div>
      <div className="detail-pairs">
        <div>
          <span>Owner</span>
          <strong>{detail.workflow.current_owner_role}</strong>
        </div>
        <div>
          <span>Queue</span>
          <strong>{detail.progress.queue}</strong>
        </div>
        <div>
          <span>Returned</span>
          <strong>{detail.workflow.is_returned ? "Yes" : "No"}</strong>
        </div>
        <div>
          <span>Deficient</span>
          <strong>{detail.workflow.is_deficient ? "Yes" : "No"}</strong>
        </div>
        <div>
          <span>Batch Ref</span>
          <strong>{detail.preparation.batch_reference || "--"}</strong>
        </div>
        <div>
          <span>Follow-up Owner</span>
          <strong>{detail.follow_up.assigned_owner}</strong>
        </div>
      </div>
      {detail.workflow.remarks ? (
        <p className="note-strip">Latest remark: {detail.workflow.remarks}</p>
      ) : null}
      {detail.workflow.return_reason ? (
        <p className="note-strip warning">
          Return reason: {detail.workflow.return_reason}
        </p>
      ) : null}
      {detail.workflow.deficiency_reason ? (
        <p className="note-strip danger">
          Deficiency: {detail.workflow.deficiency_reason}
        </p>
      ) : null}
    </article>
  );
}
