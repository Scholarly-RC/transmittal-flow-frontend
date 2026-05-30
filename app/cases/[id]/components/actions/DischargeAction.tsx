import { dischargeCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ActionProps,
  blockedReason,
  canDischarge,
  todayDateString,
} from "../../lib";

export function DischargeAction({ caseId, detail, user }: ActionProps) {
  const canRun = canDischarge(detail, user);
  return (
    <form
      id="action-discharge"
      action={dischargeCaseAction}
      className={`action-card${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Discharge Patient</h3>
      <p>Record the patient&apos;s discharge to begin the claims process</p>
      <Input type="hidden" name="case_id" value={caseId} />
      <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
        Discharge Date
        <Input
          type="date"
          name="discharge_date"
          defaultValue={todayDateString()}
          required
          className="input-soft"
        />
      </Label>
      <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
        Discharge Remarks
        <Input name="discharge_remarks" className="input-soft" />
      </Label>
      <Button type="submit" disabled={!canRun} className="btn-primary">
        Confirm Discharge
      </Button>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(canRun, "WARD", user.role, "IN-HOUSE")}
        </p>
      )}
    </form>
  );
}
