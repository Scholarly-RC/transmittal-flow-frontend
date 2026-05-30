import { closeCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
        Close Case
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "MONITORING", user.role, "PAID / COLLECTED")}
        </p>
      )}
    </form>
  );
}
