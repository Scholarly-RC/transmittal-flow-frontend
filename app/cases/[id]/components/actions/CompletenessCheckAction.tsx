import {
  completenessMarkCompleteCaseAction,
  completenessMarkDeficientCaseAction,
} from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canCompletenessCheck,
  todayDateString,
} from "../../lib";

export function CompletenessCheckAction({ caseId, detail, user }: ActionProps) {
  const canRun = canCompletenessCheck(detail, user);
  return (
    <section
      id="action-completeness-check"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Review Document Completeness</h3>
      <p>Verify all required documents are present and mark the outcome</p>

      <form action={completenessMarkCompleteCaseAction}>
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
          Approve — Documents Complete
        </button>
      </form>

      <form action={completenessMarkDeficientCaseAction}>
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
          Deficiency Remarks
          <input name="deficiency_remarks" required />
        </label>
        <button type="submit" disabled={!canRun}>
          Flag as Deficient
        </button>
      </form>

      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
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
