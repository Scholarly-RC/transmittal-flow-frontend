import { pbefCompleteCaseAction } from "@/app/actions/cases";
import { blockedReason, canPbefComplete, todayDateString, type ActionProps } from "../../lib";

export function PbefCompleteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canPbefComplete(detail, user);
  return (
    <form
      id="action-pbef-complete"
      action={pbefCompleteCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Complete PBEF</h3>
      <p>PBEF IN PROGRESS to PBEF DONE (CLAIMS only)</p>
      <input type="hidden" name="case_id" value={caseId} />
      <label>
        Action Date
        <input type="date" name="action_date" defaultValue={todayDateString()} />
      </label>
      <label>
        Remarks
        <input name="remarks" />
      </label>
      <button type="submit" disabled={!canRun}>
        Mark PBEF DONE
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "CLAIMS", user.role, "PBEF IN PROGRESS")}
        </p>
      )}
    </form>
  );
}
