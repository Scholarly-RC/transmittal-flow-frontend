import { pbefStartCaseAction } from "@/app/actions/cases";
import {
  type ActionProps,
  blockedReason,
  canPbefStart,
  todayDateString,
} from "../../lib";

export function PbefStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canPbefStart(detail, user);
  return (
    <form
      id="action-pbef-start"
      action={pbefStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Begin PBEF Preparation</h3>
      <p>
        Start preparing the PhilHealth Benefit Eligibility Form for this case
      </p>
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
        Begin Preparation
      </button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "DISCHARGED")}
        </p>
      )}
    </form>
  );
}
