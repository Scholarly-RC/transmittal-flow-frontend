import { admitCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ActionProps,
  blockedReason,
  canAdmit,
  todayDateString,
} from "../../lib";

export function AdmitAction({ caseId, detail, user }: ActionProps) {
  const canRun = canAdmit(detail, user);
  return (
    <form
      id="action-admit"
      action={admitCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Admit Patient</h3>
      <p>Record this patient&apos;s admission to the ward</p>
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
        Confirm Admission
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "WARD", user.role, "REGISTERED")}
        </p>
      )}
    </form>
  );
}
