import type { AuthUser } from "@/lib/api";
import type { CaseDetail } from "../lib";
import { AdmitAction } from "./actions/AdmitAction";
import { CloseAction } from "./actions/CloseAction";
import { CompletenessCheckAction } from "./actions/CompletenessCheckAction";
import { DischargeAction } from "./actions/DischargeAction";
import { FinalReviewReadyAction } from "./actions/FinalReviewReadyAction";
import { FinalReviewStartAction } from "./actions/FinalReviewStartAction";
import { MonitoringUpdateAction } from "./actions/MonitoringUpdateAction";
import { PbefCompleteAction } from "./actions/PbefCompleteAction";
import { PbefStartAction } from "./actions/PbefStartAction";
import { RerouteAction } from "./actions/RerouteAction";
import { ScanningCompleteAction } from "./actions/ScanningCompleteAction";
import { ScanningStartAction } from "./actions/ScanningStartAction";
import { TransmitAction } from "./actions/TransmitAction";

const TOTAL_ACTION_COUNT = 13;

export function ActionsPanel({
  caseId,
  detail,
  user,
  availableCount,
}: {
  caseId: string;
  detail: CaseDetail;
  user: AuthUser;
  availableCount: number;
}) {
  const unavailableCount = TOTAL_ACTION_COUNT - availableCount;

  return (
    <details className="detail-collapsible reveal-up">
      <summary>All Workflow Actions</summary>
      <section className="detail-card action-panel workflow-actions-shell">
        <div className="action-panel-head">
          <div>
            <p className="eyebrow">Workflow Actions</p>
            <h2>Core Workflow Actions</h2>
            <p className="detail-subtitle">
              Available actions are gated by your role and current case state.
            </p>
          </div>
          <p className="hero-chip">Your role: {user.role}</p>
        </div>
        <label className="action-visibility-toggle">
          <input id="show-unavailable-actions" type="checkbox" />
          Show unavailable actions ({unavailableCount})
        </label>
        <div className="action-grid">
          <AdmitAction caseId={caseId} detail={detail} user={user} />
          <DischargeAction caseId={caseId} detail={detail} user={user} />
          <PbefStartAction caseId={caseId} detail={detail} user={user} />
          <PbefCompleteAction caseId={caseId} detail={detail} user={user} />
          <CompletenessCheckAction caseId={caseId} detail={detail} user={user} />
          <ScanningStartAction caseId={caseId} detail={detail} user={user} />
          <ScanningCompleteAction caseId={caseId} detail={detail} user={user} />
          <FinalReviewStartAction caseId={caseId} detail={detail} user={user} />
          <FinalReviewReadyAction caseId={caseId} detail={detail} user={user} />
          <TransmitAction caseId={caseId} detail={detail} user={user} />
          <MonitoringUpdateAction caseId={caseId} detail={detail} user={user} />
          <RerouteAction caseId={caseId} detail={detail} user={user} />
          <CloseAction caseId={caseId} detail={detail} user={user} />
        </div>
      </section>
    </details>
  );
}
