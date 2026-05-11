import { finalReviewReadyCaseAction } from "@/app/actions/cases";
import { blockedReason, canFinalReviewReady, todayDateString, type ActionProps } from "../../lib";

export function FinalReviewReadyAction({ caseId, detail, user }: ActionProps) {
  const canRun = canFinalReviewReady(detail, user);
  return (
    <form
      id="action-final-review-ready"
      action={finalReviewReadyCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Ready For Transmittal</h3>
      <p>FOR FINAL REVIEW to READY FOR TRANSMITTAL (CLAIMS_SUPERVISOR only)</p>
      <input type="hidden" name="case_id" value={caseId} />
      <label>
        Action Date
        <input type="date" name="action_date" defaultValue={todayDateString()} />
      </label>
      <label>
        Batch Reference
        <input name="batch_reference" />
      </label>
      <label>
        Remarks
        <input name="remarks" />
      </label>
      <button type="submit" disabled={!canRun}>
        Mark READY FOR TRANSMITTAL
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "CLAIMS_SUPERVISOR", user.role, "FOR FINAL REVIEW")}
        </p>
      )}
    </form>
  );
}
