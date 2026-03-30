import { ArrowLeft, CornerDownRight } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  admitCaseAction,
  closeCaseAction,
  completenessMarkCompleteCaseAction,
  completenessMarkDeficientCaseAction,
  dischargeCaseAction,
  finalReviewReadyCaseAction,
  finalReviewStartCaseAction,
  monitoringUpdateCaseAction,
  pbefCompleteCaseAction,
  pbefStartCaseAction,
  queueCompletenessCheckCaseAction,
  rerouteCaseAction,
  scanningCompleteCaseAction,
  scanningStartCaseAction,
  transmitCaseAction,
} from "@/app/actions/cases";
import {
  ApiError,
  type AuthUser,
  getCaseDetail,
  getCurrentUser,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function formatDate(value: string | null) {
  if (!value) return "--";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function copyFromQuery(value: string | undefined, fallback = "") {
  if (!value) return fallback;
  return decodeURIComponent(value.replace(/\+/g, " "));
}

function canAdmit(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return user.role === "WARD" && detail.workflow.main_status === "REGISTERED";
}

function canDischarge(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return user.role === "WARD" && detail.workflow.main_status === "IN-HOUSE";
}

function canPbefStart(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return user.role === "CLAIMS" && detail.workflow.main_status === "DISCHARGED";
}

function canPbefComplete(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "PBEF IN PROGRESS"
  );
}

function canQueueCompletenessCheck(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "PBEF DONE"
  );
}

function canCompletenessCheck(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    (detail.workflow.sub_status === "PBEF DONE" ||
      detail.workflow.sub_status === "FOR COMPLETENESS CHECK")
  );
}

function canScanningStart(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "COMPLETE"
  );
}

function canScanningComplete(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "FOR SCANNING"
  );
}

function canFinalReviewStart(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "SCANNED"
  );
}

function canFinalReviewReady(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "FOR FINAL REVIEW"
  );
}

function canTransmit(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    (user.role === "LIAISON" || user.role === "CLAIMS") &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "READY FOR TRANSMITTAL"
  );
}

function canMonitoringUpdate(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "MONITORING" &&
    (detail.workflow.main_status === "TRANSMITTED" ||
      detail.workflow.main_status === "FOR MONITORING")
  );
}

function canReroute(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    (user.role === "CLAIMS" ||
      user.role === "CLAIMS_SUPERVISOR" ||
      user.role === "MONITORING") &&
    (detail.workflow.sub_status === "DEFICIENT" ||
      detail.workflow.sub_status === "RETURNED / WITH DEFICIENCY")
  );
}

function canClose(
  detail: Awaited<ReturnType<typeof getCaseDetail>>,
  user: AuthUser,
) {
  return (
    user.role === "MONITORING" &&
    detail.workflow.main_status === "FOR MONITORING" &&
    detail.workflow.sub_status === "PAID / COLLECTED"
  );
}

function blockedReason(
  enabled: boolean,
  expectedRole: string,
  currentRole: string,
  requiredState: string,
) {
  if (enabled) return null;
  if (currentRole !== expectedRole) {
    return `Requires ${expectedRole} role.`;
  }
  return `Available only when case is ${requiredState}.`;
}

export default async function CaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  const { id } = await params;
  const query = await searchParams;
  const noticeMessage = copyFromQuery(query.notice);
  const errorMessage = copyFromQuery(query.error);

  try {
    const currentUser = await getCurrentUser(token);
    const detail = await getCaseDetail(id, token);
    const canRunAdmit = canAdmit(detail, currentUser);
    const canRunDischarge = canDischarge(detail, currentUser);
    const canRunPbefStart = canPbefStart(detail, currentUser);
    const canRunPbefComplete = canPbefComplete(detail, currentUser);
    const canRunQueueCompleteness = canQueueCompletenessCheck(
      detail,
      currentUser,
    );
    const canRunCompletenessCheck = canCompletenessCheck(detail, currentUser);
    const canRunScanningStart = canScanningStart(detail, currentUser);
    const canRunScanningComplete = canScanningComplete(detail, currentUser);
    const canRunFinalReviewStart = canFinalReviewStart(detail, currentUser);
    const canRunFinalReviewReady = canFinalReviewReady(detail, currentUser);
    const canRunTransmit = canTransmit(detail, currentUser);
    const canRunMonitoringUpdate = canMonitoringUpdate(detail, currentUser);
    const canRunReroute = canReroute(detail, currentUser);
    const canRunClose = canClose(detail, currentUser);

    const infoPairs = [
      ["Patient ID", detail.case.patient_id],
      ["PhilHealth PIN", detail.case.philhealth_pin],
      ["Membership", detail.case.membership_category],
      ["Eligibility", detail.case.initial_eligibility_check],
      ["Physician", detail.case.attending_physician],
      ["Ward", detail.case.ward_unit],
    ];

    const milestonePairs = [
      ["Admission", formatDate(detail.milestones.admission_date)],
      ["Discharge", formatDate(detail.milestones.discharge_date)],
      ["PBEF Started", formatDate(detail.preparation.pbef_started_at)],
      ["PBEF Done", formatDate(detail.preparation.pbef_completed_at)],
      ["Completeness", formatDate(detail.preparation.completeness_checked_at)],
      ["Scanning", formatDate(detail.preparation.scanning_date)],
      ["Final Review", formatDate(detail.preparation.final_review_date)],
      ["Closure", formatDate(detail.milestones.closure_date)],
    ];

    return (
      <main className="detail-shell">
        <Link href="/" className="back-link">
          <ArrowLeft size={15} /> Back to dashboard
        </Link>

        <section className="detail-hero reveal-up">
          <div>
            <p className="eyebrow">Case detail</p>
            <h1>{detail.case.patient_name}</h1>
            <p className="detail-subtitle">{detail.case.case_number}</p>
          </div>
          <div className="detail-status-card">
            <span>{detail.workflow.main_status}</span>
            <strong>{detail.workflow.sub_status || "No sub-status"}</strong>
            <p>{detail.workflow.pending_action}</p>
          </div>
        </section>

        {noticeMessage ? (
          <p className="status-message notice">{noticeMessage}</p>
        ) : null}
        {errorMessage ? (
          <p className="status-message error">{errorMessage}</p>
        ) : null}

        <section className="detail-card action-panel reveal-up">
          <div className="action-panel-head">
            <div>
              <p className="eyebrow">Workflow Actions</p>
              <h2>Core Workflow Actions</h2>
              <p className="detail-subtitle">
                Available actions are gated by your role and current case state.
              </p>
            </div>
            <p className="hero-chip">Your role: {currentUser.role}</p>
          </div>
          <div className="action-grid">
            <form action={admitCaseAction} className="action-card">
              <h3>Admit Case</h3>
              <p>REGISTERED to IN-HOUSE (WARD only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunAdmit}>
                Move to IN-HOUSE
              </button>
              {canRunAdmit ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunAdmit,
                    "WARD",
                    currentUser.role,
                    "REGISTERED",
                  )}
                </p>
              )}
            </form>

            <form action={dischargeCaseAction} className="action-card">
              <h3>Discharge Case</h3>
              <p>IN-HOUSE to DISCHARGED (WARD only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Discharge Date
                <input
                  type="date"
                  name="discharge_date"
                  defaultValue={todayDateString()}
                  required
                />
              </label>
              <label>
                Discharge Remarks
                <input name="discharge_remarks" />
              </label>
              <button type="submit" disabled={!canRunDischarge}>
                Mark DISCHARGED
              </button>
              {canRunDischarge ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunDischarge,
                    "WARD",
                    currentUser.role,
                    "IN-HOUSE",
                  )}
                </p>
              )}
            </form>

            <form action={pbefStartCaseAction} className="action-card">
              <h3>Start PBEF</h3>
              <p>DISCHARGED to PBEF IN PROGRESS (CLAIMS only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunPbefStart}>
                Start PBEF
              </button>
              {canRunPbefStart ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunPbefStart,
                    "CLAIMS",
                    currentUser.role,
                    "DISCHARGED",
                  )}
                </p>
              )}
            </form>

            <form action={pbefCompleteCaseAction} className="action-card">
              <h3>Complete PBEF</h3>
              <p>PBEF IN PROGRESS to PBEF DONE (CLAIMS only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunPbefComplete}>
                Mark PBEF DONE
              </button>
              {canRunPbefComplete ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunPbefComplete,
                    "CLAIMS",
                    currentUser.role,
                    "PBEF IN PROGRESS",
                  )}
                </p>
              )}
            </form>

            <form
              action={queueCompletenessCheckCaseAction}
              className="action-card"
            >
              <h3>Queue Completeness Check</h3>
              <p>
                PBEF DONE to FOR COMPLETENESS CHECK (CLAIMS_SUPERVISOR only)
              </p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunQueueCompleteness}>
                Queue Completeness
              </button>
              {canRunQueueCompleteness ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunQueueCompleteness,
                    "CLAIMS_SUPERVISOR",
                    currentUser.role,
                    "PBEF DONE",
                  )}
                </p>
              )}
            </form>

            <section className="action-card action-card-double">
              <h3>Completeness Check</h3>
              <p>Mark case COMPLETE or DEFICIENT (CLAIMS_SUPERVISOR only)</p>

              <form action={completenessMarkCompleteCaseAction}>
                <input type="hidden" name="case_id" value={id} />
                <label>
                  Action Date
                  <input
                    type="date"
                    name="action_date"
                    defaultValue={todayDateString()}
                  />
                </label>
                <label>
                  Remarks
                  <input name="remarks" />
                </label>
                <button type="submit" disabled={!canRunCompletenessCheck}>
                  Mark COMPLETE
                </button>
              </form>

              <form action={completenessMarkDeficientCaseAction}>
                <input type="hidden" name="case_id" value={id} />
                <label>
                  Action Date
                  <input
                    type="date"
                    name="action_date"
                    defaultValue={todayDateString()}
                  />
                </label>
                <label>
                  Deficiency Remarks
                  <input name="deficiency_remarks" required />
                </label>
                <button type="submit" disabled={!canRunCompletenessCheck}>
                  Mark DEFICIENT
                </button>
              </form>

              {canRunCompletenessCheck ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunCompletenessCheck,
                    "CLAIMS_SUPERVISOR",
                    currentUser.role,
                    "PBEF DONE or FOR COMPLETENESS CHECK",
                  )}
                </p>
              )}
            </section>

            <form action={scanningStartCaseAction} className="action-card">
              <h3>Start Scanning</h3>
              <p>COMPLETE to FOR SCANNING (CLAIMS only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunScanningStart}>
                Start Scanning
              </button>
              {canRunScanningStart ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunScanningStart,
                    "CLAIMS",
                    currentUser.role,
                    "COMPLETE",
                  )}
                </p>
              )}
            </form>

            <form action={scanningCompleteCaseAction} className="action-card">
              <h3>Complete Scanning</h3>
              <p>FOR SCANNING to SCANNED (CLAIMS only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunScanningComplete}>
                Mark SCANNED
              </button>
              {canRunScanningComplete ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunScanningComplete,
                    "CLAIMS",
                    currentUser.role,
                    "FOR SCANNING",
                  )}
                </p>
              )}
            </form>

            <form action={finalReviewStartCaseAction} className="action-card">
              <h3>Start Final Review</h3>
              <p>SCANNED to FOR FINAL REVIEW (CLAIMS_SUPERVISOR only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunFinalReviewStart}>
                Start Final Review
              </button>
              {canRunFinalReviewStart ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunFinalReviewStart,
                    "CLAIMS_SUPERVISOR",
                    currentUser.role,
                    "SCANNED",
                  )}
                </p>
              )}
            </form>

            <form action={finalReviewReadyCaseAction} className="action-card">
              <h3>Ready For Transmittal</h3>
              <p>
                FOR FINAL REVIEW to READY FOR TRANSMITTAL (CLAIMS_SUPERVISOR
                only)
              </p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Batch Reference
                <input name="batch_reference" />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunFinalReviewReady}>
                Mark READY FOR TRANSMITTAL
              </button>
              {canRunFinalReviewReady ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunFinalReviewReady,
                    "CLAIMS_SUPERVISOR",
                    currentUser.role,
                    "FOR FINAL REVIEW",
                  )}
                </p>
              )}
            </form>

            <section className="action-card action-card-double">
              <h3>Transmit Case</h3>
              <p>READY FOR TRANSMITTAL to TRANSMITTED (LIAISON or CLAIMS)</p>
              <form action={transmitCaseAction}>
                <input type="hidden" name="case_id" value={id} />
                <label>
                  Date Transmitted
                  <input
                    type="date"
                    name="date_transmitted"
                    defaultValue={todayDateString()}
                    required
                  />
                </label>
                <label>
                  Mode of Transmittal
                  <select name="mode_of_transmittal" defaultValue="eClaims">
                    <option value="eClaims">eClaims</option>
                    <option value="Physical">Physical</option>
                    <option value="Both">Both</option>
                  </select>
                </label>
                <label>
                  PhilHealth Branch
                  <input name="philhealth_branch" required />
                </label>
                <label>
                  Reference Number
                  <input name="reference_number" required />
                </label>
                <label>
                  Acknowledgement Details
                  <input name="acknowledgement_details" />
                </label>
                <label>
                  Proof of Transmittal
                  <input name="proof_of_transmittal" required />
                </label>
                <label>
                  Transmitted By
                  <input name="transmitted_by" required />
                </label>
                <label>
                  Remarks
                  <input name="remarks" />
                </label>
                <button type="submit" disabled={!canRunTransmit}>
                  Mark TRANSMITTED
                </button>
              </form>
              {canRunTransmit ? null : (
                <p className="action-hint">
                  {(currentUser.role === "LIAISON" ||
                    currentUser.role === "CLAIMS") &&
                  detail.workflow.main_status === "FOR CLAIMS PREPARATION"
                    ? "Available only when case is READY FOR TRANSMITTAL."
                    : "Requires LIAISON or CLAIMS role."}
                </p>
              )}
            </section>

            <section className="action-card action-card-double">
              <h3>Monitoring Update</h3>
              <p>TRANSMITTED/FOR MONITORING updates (MONITORING only)</p>
              <form action={monitoringUpdateCaseAction}>
                <input type="hidden" name="case_id" value={id} />
                <label>
                  Monitoring Status
                  <select
                    name="monitoring_status"
                    defaultValue="RECEIVED BY PHIC"
                  >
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
                <button type="submit" disabled={!canRunMonitoringUpdate}>
                  Apply Monitoring Update
                </button>
              </form>
              {canRunMonitoringUpdate ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunMonitoringUpdate,
                    "MONITORING",
                    currentUser.role,
                    "TRANSMITTED or FOR MONITORING",
                  )}
                </p>
              )}
            </section>

            <section className="action-card action-card-double">
              <h3>Reroute Case</h3>
              <p>
                RETURNED/DEFICIENT back to preparation stage
                (CLAIMS/SUPERVISOR/MONITORING)
              </p>
              <form action={rerouteCaseAction}>
                <input type="hidden" name="case_id" value={id} />
                <label>
                  Target Stage
                  <select name="target_sub_status" defaultValue="FOR SCANNING">
                    <option value="PBEF IN PROGRESS">PBEF IN PROGRESS</option>
                    <option value="FOR COMPLETENESS CHECK">
                      FOR COMPLETENESS CHECK
                    </option>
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
                <button type="submit" disabled={!canRunReroute}>
                  Reroute To Preparation
                </button>
              </form>
              {canRunReroute ? null : (
                <p className="action-hint">
                  {(currentUser.role === "CLAIMS" ||
                    currentUser.role === "CLAIMS_SUPERVISOR" ||
                    currentUser.role === "MONITORING") &&
                  detail.workflow.sub_status !== "DEFICIENT" &&
                  detail.workflow.sub_status !== "RETURNED / WITH DEFICIENCY"
                    ? "Available only for DEFICIENT or RETURNED / WITH DEFICIENCY cases."
                    : "Requires CLAIMS, CLAIMS_SUPERVISOR, or MONITORING role."}
                </p>
              )}
            </section>

            <form action={closeCaseAction} className="action-card">
              <h3>Close Case</h3>
              <p>PAID / COLLECTED to CLOSED (MONITORING only)</p>
              <input type="hidden" name="case_id" value={id} />
              <label>
                Action Date
                <input
                  type="date"
                  name="action_date"
                  defaultValue={todayDateString()}
                />
              </label>
              <label>
                Remarks
                <input name="remarks" />
              </label>
              <button type="submit" disabled={!canRunClose}>
                Mark CLOSED
              </button>
              {canRunClose ? null : (
                <p className="action-hint">
                  {blockedReason(
                    canRunClose,
                    "MONITORING",
                    currentUser.role,
                    "PAID / COLLECTED",
                  )}
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="detail-grid">
          <article className="detail-card reveal-up">
            <h2>Case Snapshot</h2>
            <div className="detail-pairs">
              {infoPairs.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="detail-card accent-card reveal-up">
            <h2>Workflow</h2>
            <div className="detail-pairs">
              <div>
                <span>Owner</span>
                <strong>{detail.workflow.current_owner_role}</strong>
              </div>
              <div>
                <span>Queue</span>
                <strong>{detail.progress.queue}</strong>
              </div>
              <div>
                <span>Returned</span>
                <strong>{detail.workflow.is_returned ? "Yes" : "No"}</strong>
              </div>
              <div>
                <span>Deficient</span>
                <strong>{detail.workflow.is_deficient ? "Yes" : "No"}</strong>
              </div>
              <div>
                <span>Batch Ref</span>
                <strong>{detail.preparation.batch_reference || "--"}</strong>
              </div>
              <div>
                <span>Follow-up Owner</span>
                <strong>{detail.follow_up.assigned_owner}</strong>
              </div>
            </div>
            {detail.workflow.remarks ? (
              <p className="note-strip">
                Latest remark: {detail.workflow.remarks}
              </p>
            ) : null}
            {detail.workflow.return_reason ? (
              <p className="note-strip warning">
                Return reason: {detail.workflow.return_reason}
              </p>
            ) : null}
            {detail.workflow.deficiency_reason ? (
              <p className="note-strip danger">
                Deficiency: {detail.workflow.deficiency_reason}
              </p>
            ) : null}
          </article>
        </section>

        <section className="detail-grid">
          <article className="detail-card reveal-up">
            <h2>Milestones</h2>
            <div className="detail-pairs detail-pairs-compact">
              {milestonePairs.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </article>

          <article className="detail-card reveal-up">
            <h2>Monitoring</h2>
            <div className="detail-pairs detail-pairs-compact">
              <div>
                <span>Date Transmitted</span>
                <strong>
                  {formatDate(detail.monitoring.date_transmitted)}
                </strong>
              </div>
              <div>
                <span>Latest Status</span>
                <strong>{detail.monitoring.latest_status || "--"}</strong>
              </div>
              <div>
                <span>Status Date</span>
                <strong>
                  {formatDate(detail.monitoring.latest_status_date)}
                </strong>
              </div>
              <div>
                <span>Next Follow Up</span>
                <strong>{detail.monitoring.next_follow_up_action}</strong>
              </div>
              <div>
                <span>Approval Date</span>
                <strong>{formatDate(detail.monitoring.approval_date)}</strong>
              </div>
              <div>
                <span>Payment Date</span>
                <strong>{formatDate(detail.monitoring.payment_date)}</strong>
              </div>
            </div>
          </article>
        </section>

        <section className="detail-grid">
          <article className="detail-card reveal-up">
            <h2>Progress</h2>
            <div className="detail-pairs detail-pairs-compact">
              <div>
                <span>Phase</span>
                <strong>{detail.progress.phase}</strong>
              </div>
              <div>
                <span>Queue</span>
                <strong>{detail.progress.queue}</strong>
              </div>
              <div>
                <span>Current Step</span>
                <strong>
                  {detail.progress.preparation.current_step || "--"}
                </strong>
              </div>
              <div>
                <span>Completed Steps</span>
                <strong>
                  {detail.progress.preparation.completed_steps}/
                  {detail.progress.preparation.total_steps}
                </strong>
              </div>
            </div>
          </article>

          <article className="detail-card reveal-up">
            <h2>Follow-up</h2>
            <div className="detail-pairs detail-pairs-compact">
              <div>
                <span>Requires Follow-up</span>
                <strong>
                  {detail.follow_up.requires_follow_up ? "Yes" : "No"}
                </strong>
              </div>
              <div>
                <span>Reason</span>
                <strong>{detail.follow_up.follow_up_reason || "--"}</strong>
              </div>
              <div>
                <span>Recommended</span>
                <strong>{detail.follow_up.recommended_action}</strong>
              </div>
              <div>
                <span>Assigned Owner</span>
                <strong>{detail.follow_up.assigned_owner}</strong>
              </div>
            </div>
          </article>
        </section>

        <section className="detail-grid detail-grid-wide">
          <article className="detail-card reveal-up">
            <h2>Transmittals</h2>
            <div className="timeline-list">
              {detail.transmittals.length === 0 ? (
                <p className="empty-card">No transmittal record yet.</p>
              ) : (
                detail.transmittals.map((item) => (
                  <div key={item.id} className="timeline-item">
                    <div className="timeline-dot" />
                    <div>
                      <strong>{item.reference_number}</strong>
                      <p>
                        {item.mode_of_transmittal} • {item.philhealth_branch} •{" "}
                        {formatDate(item.date_transmitted)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="detail-card reveal-up">
            <h2>History</h2>
            <div className="timeline-list">
              {detail.history.map((entry) => (
                <div key={entry.id} className="timeline-item">
                  <div className="timeline-dot" />
                  <div>
                    <strong>{entry.action_type}</strong>
                    <p>
                      {entry.updated_by_role}
                      {entry.updated_by_user_id
                        ? ` • ${entry.updated_by_user_id}`
                        : ""}{" "}
                      • {formatDate(entry.created_at)}
                    </p>
                    <p className="timeline-state">
                      {entry.previous_sub_status ||
                        entry.previous_main_status ||
                        "Start"}
                      <CornerDownRight size={13} />
                      {entry.new_sub_status || entry.new_main_status}
                    </p>
                    {entry.remarks ? <p>{entry.remarks}</p> : null}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    notFound();
  }
}
