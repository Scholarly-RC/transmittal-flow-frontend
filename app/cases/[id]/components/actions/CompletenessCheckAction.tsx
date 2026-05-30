import {
  completenessMarkCompleteCaseAction,
  completenessMarkDeficientCaseAction,
} from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
          Approve — Documents Complete
        </Button>
      </form>

      <form action={completenessMarkDeficientCaseAction}>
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
          Deficiency Remarks
          <Input name="deficiency_remarks" required className="input-soft" />
        </Label>
        <Button type="submit" disabled={!canRun} className="btn-primary">
          Flag as Deficient
        </Button>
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
