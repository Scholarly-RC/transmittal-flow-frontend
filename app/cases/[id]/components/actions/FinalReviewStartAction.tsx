import { finalReviewStartCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canFinalReviewStart,
  todayDateString,
} from "../../lib";

export function FinalReviewStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canFinalReviewStart(detail, user);
  return (
    <form
      id="action-final-review-start"
      action={finalReviewStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Begin Final Review</h3>
      <p>Start the final pre-transmittal review of scanned documents</p>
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
        Remarks
        <input name="remarks" />
      </label>
      <button type="submit" disabled={!canRun}>
        Start Final Review
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS_SUPERVISOR", user.role, "SCANNED")}
        </p>
      )}
    </form>
  );
}
