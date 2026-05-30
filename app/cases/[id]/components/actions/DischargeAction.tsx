import { dischargeCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canDischarge,
  todayDateString,
} from "../../lib";

export function DischargeAction({ caseId, detail, user }: ActionProps) {
  const canRun = canDischarge(detail, user);
  return (
    <form
      id="action-discharge"
      action={dischargeCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Discharge Patient</h3>
      <p>Record the patient&apos;s discharge to begin the claims process</p>
      <input type="hidden" name="case_id" value={caseId} />
      <label>
        Discharge Date
        <input
          type="date"
          name="discharge_date"
          defaultValue={todayDateString()}
          required
        />
      </label>
      <label>
        Discharge Remarks
        <input name="discharge_remarks" />
      </label>
      <button type="submit" disabled={!canRun}>
        Confirm Discharge
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "WARD", user.role, "IN-HOUSE")}
        </p>
      )}
    </form>
  );
}
