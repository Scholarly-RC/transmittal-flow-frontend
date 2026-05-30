import { CornerDownRight } from "lucide-react";
import { type CaseDetail, formatDate } from "../lib";

export function DetailCollapsible({ detail }: { detail: CaseDetail }) {
  return (
    <details className="mt-[0.95rem] rounded-[16px] border border-line bg-panel-soft px-[0.75rem] py-[0.72rem] animate-[revealUp_520ms_ease_both]">
      <summary className="cursor-pointer list-none font-mono text-[0.76rem] tracking-[0.04em] text-muted uppercase [&::-webkit-details-marker]:hidden">
        Progress, Follow-up, Transmittals, and History
      </summary>

      <section className="mt-[0.72rem] grid grid-cols-2 gap-[0.8rem] max-[1080px]:grid-cols-1">
        <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <h2>Progress</h2>
          <div className="grid grid-cols-2 gap-[0.85rem] max-[720px]:grid-cols-1">
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Phase
              </span>
              <strong>{detail.progress.phase}</strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Queue
              </span>
              <strong>{detail.progress.queue}</strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Current Step
              </span>
              <strong>
                {detail.progress.preparation.current_step || "--"}
              </strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Completed Steps
              </span>
              <strong>
                {detail.progress.preparation.completed_steps}/
                {detail.progress.preparation.total_steps}
              </strong>
            </div>
          </div>
        </article>

        <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <h2>Follow-up</h2>
          <div className="grid grid-cols-2 gap-[0.85rem] max-[720px]:grid-cols-1">
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Requires Follow-up
              </span>
              <strong>
                {detail.follow_up.requires_follow_up ? "Yes" : "No"}
              </strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Reason
              </span>
              <strong>{detail.follow_up.follow_up_reason || "--"}</strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Recommended
              </span>
              <strong>{detail.follow_up.recommended_action}</strong>
            </div>
            <div>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                Assigned Owner
              </span>
              <strong>{detail.follow_up.assigned_owner}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="mt-4 grid grid-cols-[0.9fr_1.1fr] gap-[0.8rem] max-[1080px]:grid-cols-1">
        <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <h2>Transmittals</h2>
          <div className="grid gap-[0.6rem]">
            {detail.transmittals.length === 0 ? (
              <p className="panel-card">No transmittal record yet.</p>
            ) : (
              detail.transmittals.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[16px_1fr] gap-[0.8rem]"
                >
                  <div className="mt-[0.3rem] h-3 w-3 rounded-full bg-[linear-gradient(135deg,var(--accent-clay),var(--accent-amber))] shadow-[0_0_0_4px_rgba(201,109,69,0.12)]" />
                  <div>
                    <strong>{item.reference_number}</strong>
                    <p className="mt-[0.45rem] text-ink-soft">
                      {item.mode_of_transmittal} • {item.philhealth_branch} •{" "}
                      {formatDate(item.date_transmitted)}
                    </p>
                    {item.document_id && (
                      <a
                        href={`/api/documents/${item.document_id}`}
                        download
                        className="inline-flex items-center gap-[0.35rem] text-[0.8rem] text-accent-clay"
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

        <article className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <h2>History</h2>
          <div className="grid gap-[0.6rem]">
            {detail.history.map((entry) => (
              <div
                key={entry.id}
                className="grid grid-cols-[16px_1fr] gap-[0.8rem]"
              >
                <div className="mt-[0.3rem] h-3 w-3 rounded-full bg-[linear-gradient(135deg,var(--accent-clay),var(--accent-amber))] shadow-[0_0_0_4px_rgba(201,109,69,0.12)]" />
                <div>
                  <strong>{entry.action_type}</strong>
                  <p className="mt-[0.45rem] text-ink-soft">
                    {entry.updated_by_role}
                    {entry.updated_by_user_id
                      ? ` • ${entry.updated_by_user_id}`
                      : ""}{" "}
                    • {formatDate(entry.created_at)}
                  </p>
                  <p className="flex items-center justify-start gap-3 text-muted">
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
