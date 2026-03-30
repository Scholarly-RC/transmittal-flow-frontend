import { ArrowLeft, CornerDownRight } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ApiError, getCaseDetail } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function formatDate(value: string | null) {
  if (!value) return "--";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  const { id } = await params;

  try {
    const detail = await getCaseDetail(id, token);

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
