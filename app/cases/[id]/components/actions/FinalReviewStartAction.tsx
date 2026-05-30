import { finalReviewStartCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ActionProps,
  blockedReason,
  canFinalReviewStart,
  todayDateString,
} from "../../lib";

export function FinalReviewStartAction({ caseId, detail, user }: ActionProps) {
  const canRun = canFinalReviewStart(detail, user);
  return (
    <form
      id="action-final-review-start"
      action={finalReviewStartCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Begin Final Review</h3>
      <p>Start the final pre-transmittal review of scanned documents</p>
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
        Start Final Review
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS_SUPERVISOR", user.role, "SCANNED")}
        </p>
      )}
    </form>
  );
}
