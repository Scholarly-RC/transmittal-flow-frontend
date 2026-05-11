import { scanningStartCaseAction } from "@/app/actions/cases";
import { blockedReason, canScanningStart, todayDateString, type ActionProps } from "../../lib";

export function ScanningStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canScanningStart(detail, user);
  return (
    <form
      id="action-scanning-start"
      action={scanningStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Start Scanning</h3>
      <p>COMPLETE to FOR SCANNING (CLAIMS only)</p>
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
        Start Scanning
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "CLAIMS", user.role, "COMPLETE")}
        </p>
      )}
    </form>
  );
}
