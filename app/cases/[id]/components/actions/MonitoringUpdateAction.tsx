import { monitoringUpdateCaseAction } from "@/app/actions/cases";
import { blockedReason, canMonitoringUpdate, todayDateString, type ActionProps } from "../../lib";

export function MonitoringUpdateAction({ caseId, detail, user }: ActionProps) {
  const canRun = canMonitoringUpdate(detail, user);
  return (
    <section
      id="action-monitoring-update"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Monitoring Update</h3>
      <p>TRANSMITTED/FOR MONITORING updates (MONITORING only)</p>
      <form action={monitoringUpdateCaseAction}>
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Monitoring Status
          <select name="monitoring_status" defaultValue="RECEIVED BY PHIC">
            <option value="RECEIVED BY PHIC">RECEIVED BY PHIC</option>
            <option value="IN PROCESS">IN PROCESS</option>
            <option value="RETURNED / WITH DEFICIENCY">
              RETURNED / WITH DEFICIENCY
            </option>
            <option value="APPROVED">APPROVED</option>
            <option value="PAID / COLLECTED">PAID / COLLECTED</option>
          </select>
        </label>
        <label>
          Action Date
          <input
            type="date"
            name="action_date"
            defaultValue={todayDateString()}
            required
          />
        </label>
        <label>
          Monitoring Remarks
          <input name="remarks" />
        </label>
        <label>
          Payment Reference
          <input name="payment_reference" />
        </label>
        <button type="submit" disabled={!canRun}>
          Apply Monitoring Update
        </button>
      </form>
      {!canRun && (
        <p className="action-hint">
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
