import { requestRollbackAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type ActionProps,
  canRequestRollback,
  rollbackTargetForCase,
} from "../../lib";

export function RequestRollbackAction({ caseId, detail, user }: ActionProps) {
  const canRun = canRequestRollback(detail, user);
  const target = rollbackTargetForCase(detail);
  if (!target) return null;

  return (
    <section className={`action-card${canRun ? "" : " is-unavailable"}`}>
      <h3>Request rollback</h3>
      <p>
        Submit a status correction request to move this case back to {target}.
      </p>
      <form action={requestRollbackAction} className="grid gap-[0.55rem]">
        <Input type="hidden" name="case_id" value={caseId} />
        <Input type="hidden" name="to_main_status" value={target} />
        <Label className="grid gap-[0.25rem]">
          <span className="font-mono text-[0.72rem] tracking-[0.04em] text-muted uppercase">
            Reason
          </span>
          <Textarea
            name="rollback_reason"
            required
            minLength={5}
            rows={3}
            className="input-soft min-h-[5.5rem]"
          />
        </Label>
        <Button
          type="submit"
          variant="outline"
          className="btn-secondary"
          disabled={!canRun}
        >
          Request rollback
        </Button>
      </form>
    </section>
  );
}
