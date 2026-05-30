import { scanningStartCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canScanningStart,
  todayDateString,
} from "../../lib";

export function ScanningStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canScanningStart(detail, user);
  return (
    <form
      id="action-scanning-start"
      action={scanningStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Send to Scanning</h3>
      <p>Forward the completed documents for scanning</p>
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
        Send for Scanning
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "COMPLETE")}
        </p>
      )}
    </form>
  );
}
