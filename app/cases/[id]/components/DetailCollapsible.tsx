import { CornerDownRight } from "lucide-react";
import { type CaseDetail, formatDate } from "../lib";

export function DetailCollapsible({ detail }: { detail: CaseDetail }) {
  return (
    <details className="detail-collapsible reveal-up">
      <summary>Progress, Follow-up, Transmittals, and History</summary>

      <section className="detail-grid">
        <article className="detail-card">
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

        <article className="detail-card">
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
        <article className="detail-card">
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
                    {item.document_id && (
                      <a
                        href={`/api/documents/${item.document_id}`}
                        download
                        className="inline-link"
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--accent-clay)",
                        }}
                      >
                        Download Proof
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="detail-card">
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
    </details>
  );
}
