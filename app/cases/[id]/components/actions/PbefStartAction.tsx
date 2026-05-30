import { pbefStartCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
        Begin Preparation
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "CLAIMS", user.role, "DISCHARGED")}
        </p>
      )}
    </form>
  );
}
