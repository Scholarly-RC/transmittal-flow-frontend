import { scanningCompleteCaseAction } from "@/app/actions/cases";
import { blockedReason, canScanningComplete, todayDateString, type ActionProps } from "../../lib";

export function ScanningCompleteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canScanningComplete(detail, user);
  return (
    <form
      id="action-scanning-complete"
      action={scanningCompleteCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Complete Scanning</h3>
      <p>FOR SCANNING to SCANNED (CLAIMS only)</p>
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
        Mark SCANNED
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "CLAIMS", user.role, "FOR SCANNING")}
        </p>
      )}
    </form>
  );
}
