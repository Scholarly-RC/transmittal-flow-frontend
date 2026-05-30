import { monitoringUpdateCaseAction } from "@/app/actions/cases";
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
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Monitoring Status
          <select name="monitoring_status" defaultValue="RECEIVED BY PHIC">
            <option value="RECEIVED BY PHIC">Received by PhilHealth</option>
            <option value="IN PROCESS">In Process</option>
            <option value="RETURNED / WITH DEFICIENCY">
              Returned — With Deficiency
            </option>
            <option value="APPROVED">Approved</option>
            <option value="PAID / COLLECTED">Paid / Collected</option>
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
          Save Status Update
        </button>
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
