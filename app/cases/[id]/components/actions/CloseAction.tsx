import { closeCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canClose,
  todayDateString,
} from "../../lib";

export function CloseAction({ caseId, detail, user }: ActionProps) {
  const canRun = canClose(detail, user);
  return (
    <form
      id="action-close"
      action={closeCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Close Case</h3>
      <p>Mark this case as fully closed after payment has been collected</p>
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
        Close Case
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "MONITORING", user.role, "PAID / COLLECTED")}
        </p>
      )}
    </form>
  );
}
