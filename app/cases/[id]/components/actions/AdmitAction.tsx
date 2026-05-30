import { admitCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canAdmit,
  todayDateString,
} from "../../lib";

export function AdmitAction({ caseId, detail, user }: ActionProps) {
  const canRun = canAdmit(detail, user);
  return (
    <form
      id="action-admit"
      action={admitCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Admit Patient</h3>
      <p>Record this patient&apos;s admission to the ward</p>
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
        Confirm Admission
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "WARD", user.role, "REGISTERED")}
        </p>
      )}
    </form>
  );
}
