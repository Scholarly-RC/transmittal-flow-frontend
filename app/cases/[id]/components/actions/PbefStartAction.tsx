import { pbefStartCaseAction } from "@/app/actions/cases";
import { blockedReason, canPbefStart, todayDateString, type ActionProps } from "../../lib";

export function PbefStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canPbefStart(detail, user);
  return (
    <form
      id="action-pbef-start"
      action={pbefStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Start PBEF</h3>
      <p>DISCHARGED to PBEF IN PROGRESS (CLAIMS only)</p>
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
        Start PBEF
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "CLAIMS", user.role, "DISCHARGED")}
        </p>
      )}
    </form>
  );
}
