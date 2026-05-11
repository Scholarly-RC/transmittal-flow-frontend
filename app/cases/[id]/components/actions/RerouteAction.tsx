import { rerouteCaseAction } from "@/app/actions/cases";
import { canReroute, todayDateString, type ActionProps } from "../../lib";

export function RerouteAction({ caseId, detail, user }: ActionProps) {
  const canRun = canReroute(detail, user);
  const isRightRole =
    user.role === "CLAIMS" ||
    user.role === "CLAIMS_SUPERVISOR" ||
    user.role === "MONITORING";

  return (
    <section
      id="action-reroute"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Reroute Case</h3>
      <p>RETURNED/DEFICIENT back to preparation stage (CLAIMS/SUPERVISOR/MONITORING)</p>
      <form action={rerouteCaseAction}>
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Target Stage
          <select name="target_sub_status" defaultValue="FOR SCANNING">
            <option value="PBEF IN PROGRESS">PBEF IN PROGRESS</option>
            <option value="FOR COMPLETENESS CHECK">FOR COMPLETENESS CHECK</option>
            <option value="FOR SCANNING">FOR SCANNING</option>
            <option value="FOR FINAL REVIEW">FOR FINAL REVIEW</option>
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
          Reroute Reason
          <input name="reroute_reason" required />
        </label>
        <button type="submit" disabled={!canRun}>
          Reroute To Preparation
        </button>
      </form>
      {!canRun && (
        <p className="action-hint">
          {isRightRole &&
          detail.workflow.sub_status !== "DEFICIENT" &&
          detail.workflow.sub_status !== "RETURNED / WITH DEFICIENCY"
            ? "Available only for DEFICIENT or RETURNED / WITH DEFICIENCY cases."
            : "Requires CLAIMS, CLAIMS_SUPERVISOR, or MONITORING role."}
        </p>
      )}
    </section>
  );
}
