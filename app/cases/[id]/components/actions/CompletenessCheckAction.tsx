import {
  completenessMarkCompleteCaseAction,
  completenessMarkDeficientCaseAction,
} from "@/app/actions/cases";
import { blockedReason, canCompletenessCheck, todayDateString, type ActionProps } from "../../lib";

export function CompletenessCheckAction({ caseId, detail, user }: ActionProps) {
  const canRun = canCompletenessCheck(detail, user);
  return (
    <section
      id="action-completeness-check"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Completeness Check</h3>
      <p>Mark case COMPLETE or DEFICIENT (CLAIMS_SUPERVISOR only)</p>

      <form action={completenessMarkCompleteCaseAction}>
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
          Mark COMPLETE
        </button>
      </form>

      <form action={completenessMarkDeficientCaseAction}>
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Action Date
          <input type="date" name="action_date" defaultValue={todayDateString()} />
        </label>
        <label>
          Deficiency Remarks
          <input name="deficiency_remarks" required />
        </label>
        <button type="submit" disabled={!canRun}>
          Mark DEFICIENT
        </button>
      </form>

      {!canRun && (
        <p className="action-hint">
          {blockedReason(
            canRun,
            "CLAIMS_SUPERVISOR",
            user.role,
            "PBEF DONE or FOR COMPLETENESS CHECK",
          )}
        </p>
      )}
    </section>
  );
}
