import { rerouteCaseAction } from "@/app/actions/cases";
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
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          Requires role: CLAIMS, CLAIMS_SUPERVISOR, or MONITORING. Case must be
          in: DEFICIENT or RETURNED / WITH DEFICIENCY.
        </p>
      )}
    </section>
  );
}
