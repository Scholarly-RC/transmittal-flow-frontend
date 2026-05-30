import { pbefCompleteCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canPbefComplete,
  todayDateString,
} from "../../lib";

export function PbefCompleteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canPbefComplete(detail, user);
  return (
    <form
      id="action-pbef-complete"
      action={pbefCompleteCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Submit Completed PBEF</h3>
      <p>Mark the PBEF as completed and submit it for supervisor review</p>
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
        Submit PBEF
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "PBEF IN PROGRESS")}
        </p>
      )}
    </form>
  );
}
