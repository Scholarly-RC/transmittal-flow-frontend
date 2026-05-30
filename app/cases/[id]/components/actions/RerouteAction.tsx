import { rerouteCaseAction } from "@/app/actions/cases";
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
import { type ActionProps, canReroute, todayDateString } from "../../lib";

export function RerouteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canReroute(detail, user);

  return (
    <section
      id="action-reroute"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Return for Correction</h3>
      <p>Send this deficient or returned case back to the preparation team</p>
      <form action={rerouteCaseAction}>
        <Input type="hidden" name="case_id" value={caseId} />
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Target Stage
          <Select name="target_sub_status" defaultValue="FOR SCANNING">
            <SelectTrigger className="input-soft h-[2.25rem] w-full">
              <SelectValue placeholder="Target stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PBEF IN PROGRESS">PBEF Preparation</SelectItem>
              <SelectItem value="FOR COMPLETENESS CHECK">
                Completeness Review
              </SelectItem>
              <SelectItem value="FOR SCANNING">Scanning</SelectItem>
              <SelectItem value="FOR FINAL REVIEW">Final Review</SelectItem>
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
          Reroute Reason
          <Input name="reroute_reason" required className="input-soft" />
        </Label>
        <Button type="submit" disabled={!canRun} className="btn-primary">
          Return for Correction
        </Button>
      </form>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          Requires role: CLAIMS, CLAIMS_SUPERVISOR, or MONITORING. Case must be
          in: DEFICIENT or RETURNED / WITH DEFICIENCY.
        </p>
      )}
    </section>
  );
}
