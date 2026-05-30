import { finalReviewReadyCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ActionProps,
  blockedReason,
  canFinalReviewReady,
  todayDateString,
} from "../../lib";

export function FinalReviewReadyAction({ caseId, detail, user }: ActionProps) {
  const canRun = canFinalReviewReady(detail, user);
  return (
    <form
      id="action-final-review-ready"
      action={finalReviewReadyCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Approve for Transmittal</h3>
      <p>Approve this case and mark it ready for submission to PhilHealth</p>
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
        Batch Reference
        <Input name="batch_reference" className="input-soft" />
      </Label>
      <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
        Remarks
        <Input name="remarks" className="input-soft" />
      </Label>
      <Button type="submit" disabled={!canRun} className="btn-primary">
        Approve for Transmittal
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(
            canRun,
            "CLAIMS_SUPERVISOR",
            user.role,
            "FOR FINAL REVIEW",
          )}
        </p>
      )}
    </form>
  );
}
