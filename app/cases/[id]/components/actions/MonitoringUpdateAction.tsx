import { monitoringUpdateCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type ActionProps,
  blockedReason,
  canMonitoringUpdate,
  todayDateString,
} from "../../lib";

export function MonitoringUpdateAction({ caseId, detail, user }: ActionProps) {
  const canRun = canMonitoringUpdate(detail, user);
  return (
    <section
      id="action-monitoring-update"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Update PhilHealth Status</h3>
      <p>Record the current processing status received from PhilHealth</p>
      <form action={monitoringUpdateCaseAction}>
        <Input type="hidden" name="case_id" value={caseId} />
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Monitoring Status
          <Select name="monitoring_status" defaultValue="RECEIVED BY PHIC">
            <SelectTrigger className="input-soft h-[2.25rem] w-full">
              <SelectValue placeholder="Monitoring status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="RECEIVED BY PHIC">
                Received by PhilHealth
              </SelectItem>
              <SelectItem value="IN PROCESS">In Process</SelectItem>
              <SelectItem value="RETURNED / WITH DEFICIENCY">
                Returned — With Deficiency
              </SelectItem>
              <SelectItem value="APPROVED">Approved</SelectItem>
              <SelectItem value="PAID / COLLECTED">Paid / Collected</SelectItem>
            </SelectContent>
          </Select>
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Action Date
          <Input
            type="date"
            name="action_date"
            defaultValue={todayDateString()}
            required
            className="input-soft"
          />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Monitoring Remarks
          <Input name="remarks" className="input-soft" />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Payment Reference
          <Input name="payment_reference" className="input-soft" />
        </Label>
        <Button type="submit" disabled={!canRun} className="btn-primary">
          Save Status Update
        </Button>
      </form>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          {blockedReason(
            canRun,
            "MONITORING",
            user.role,
            "TRANSMITTED or FOR MONITORING",
          )}
        </p>
      )}
    </section>
  );
}
