import { finalReviewReadyCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canFinalReviewReady,
  todayDateString,
} from "../../lib";

export function FinalReviewReadyAction({ caseId, detail, user }: ActionProps) {
  const canRun = canFinalReviewReady(detail, user);
  return (
    <form
      id="action-final-review-ready"
      action={finalReviewReadyCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Approve for Transmittal</h3>
      <p>Approve this case and mark it ready for submission to PhilHealth</p>
      <input type="hidden" name="case_id" value={caseId} />
      <label>
        Action Date
        <input
          type="date"
          name="action_date"
          defaultValue={todayDateString()}
        />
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
        Approve for Transmittal
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(
            canRun,
            "CLAIMS_SUPERVISOR",
            user.role,
            "FOR FINAL REVIEW",
          )}
        </p>
      )}
    </form>
  );
}
