import type { AuthUser } from "@/lib/api";
import {
  canAdmit,
  canClose,
  canCompletenessCheck,
  canDischarge,
  canFinalReviewReady,
  canFinalReviewStart,
  canMonitoringUpdate,
  canPbefComplete,
  canPbefStart,
  canReroute,
  canScanningComplete,
  canScanningStart,
  canTransmit,
  type CaseDetail,
} from "../lib";

const ALL_QUICK_ACTIONS = [
  { label: "Admit Case", targetId: "action-admit", check: canAdmit },
  { label: "Discharge Case", targetId: "action-discharge", check: canDischarge },
  { label: "Start PBEF", targetId: "action-pbef-start", check: canPbefStart },
  { label: "Complete PBEF", targetId: "action-pbef-complete", check: canPbefComplete },
  { label: "Completeness Check", targetId: "action-completeness-check", check: canCompletenessCheck },
  { label: "Start Scanning", targetId: "action-scanning-start", check: canScanningStart },
  { label: "Complete Scanning", targetId: "action-scanning-complete", check: canScanningComplete },
  { label: "Start Final Review", targetId: "action-final-review-start", check: canFinalReviewStart },
  { label: "Ready For Transmittal", targetId: "action-final-review-ready", check: canFinalReviewReady },
  { label: "Transmit Case", targetId: "action-transmit", check: canTransmit },
  { label: "Monitoring Update", targetId: "action-monitoring-update", check: canMonitoringUpdate },
  { label: "Reroute Case", targetId: "action-reroute", check: canReroute },
  { label: "Close Case", targetId: "action-close", check: canClose },
] as const;

export function QuickActionsPanel({
  detail,
  user,
}: {
  detail: CaseDetail;
  user: AuthUser;
}) {
  const available = ALL_QUICK_ACTIONS.filter((a) => a.check(detail, user));

  return (
    <section className="detail-card quick-action-panel reveal-up">
      <div className="action-panel-head">
        <div>
          <p className="eyebrow">Next Action</p>
          <h2>What You Can Do Right Now</h2>
          <p className="detail-subtitle">
            Only actions currently allowed for your role and this case state are
            shown here.
          </p>
        </div>
        <p className="hero-chip">Your role: {user.role}</p>
      </div>
      {available.length === 0 ? (
        <p className="detail-subtitle">
          No available action for your role at the current case state. Review
          workflow details and history below.
        </p>
      ) : (
        <div className="quick-action-list">
          {available.map((action) => (
            <a
              key={action.targetId}
              href={`#${action.targetId}`}
              className="quick-action-link"
            >
              {action.label}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
