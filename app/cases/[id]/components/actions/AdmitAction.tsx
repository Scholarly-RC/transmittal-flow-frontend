import { admitCaseAction } from "@/app/actions/cases";
import { blockedReason, canAdmit, todayDateString, type ActionProps } from "../../lib";

export function AdmitAction({ caseId, detail, user }: ActionProps) {
  const canRun = canAdmit(detail, user);
  return (
    <form
      id="action-admit"
      action={admitCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Admit Case</h3>
      <p>REGISTERED to IN-HOUSE (WARD only)</p>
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
        Move to IN-HOUSE
      </button>
      {!canRun && (
        <p className="action-hint">
          {blockedReason(canRun, "WARD", user.role, "REGISTERED")}
        </p>
      )}
    </form>
  );
}
