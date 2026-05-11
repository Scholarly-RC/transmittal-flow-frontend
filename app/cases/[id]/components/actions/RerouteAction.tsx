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
      <h3>Return for Correction</h3>
      <p>Send this deficient or returned case back to the preparation team</p>
      <form action={rerouteCaseAction}>
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Target Stage
          <select name="target_sub_status" defaultValue="FOR SCANNING">
            <option value="PBEF IN PROGRESS">PBEF Preparation</option>
            <option value="FOR COMPLETENESS CHECK">Completeness Review</option>
            <option value="FOR SCANNING">Scanning</option>
            <option value="FOR FINAL REVIEW">Final Review</option>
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
          Return for Correction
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
