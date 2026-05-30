import { scanningCompleteCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canScanningComplete,
  todayDateString,
} from "../../lib";

export function ScanningCompleteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canScanningComplete(detail, user);
  return (
    <form
      id="action-scanning-complete"
      action={scanningCompleteCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Confirm Scanning Complete</h3>
      <p>Confirm that all documents have been successfully scanned</p>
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
        Confirm Scanned
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "FOR SCANNING")}
        </p>
      )}
    </form>
  );
}
