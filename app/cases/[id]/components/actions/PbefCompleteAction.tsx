import { pbefCompleteCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ActionProps,
  blockedReason,
  canPbefComplete,
  todayDateString,
} from "../../lib";

export function PbefCompleteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canPbefComplete(detail, user);
  return (
    <form
      id="action-pbef-complete"
      action={pbefCompleteCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Submit Completed PBEF</h3>
      <p>Mark the PBEF as completed and submit it for supervisor review</p>
      <Input type="hidden" name="case_id" value={caseId} />
      <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
        Action Date
        <Input
          type="date"
          name="action_date"
          defaultValue={todayDateString()}
          className="input-soft"
        />
      </Label>
      <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
        Remarks
        <Input name="remarks" className="input-soft" />
      </Label>
      <Button type="submit" disabled={!canRun} className="btn-primary">
        Submit PBEF
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "PBEF IN PROGRESS")}
        </p>
      )}
    </form>
  );
}
