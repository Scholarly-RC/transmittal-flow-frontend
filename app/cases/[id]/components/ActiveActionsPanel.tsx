import type { AuthUser } from "@/lib/api";
import {
  type CaseDetail,
  canAdmit,
  canClose,
  canCompletenessCheck,
  canDischarge,
  canFinalReviewReady,
  canFinalReviewStart,
  canMonitoringUpdate,
  canPbefComplete,
  canPbefStart,
  canRequestRollback,
  canReroute,
  canScanningComplete,
  canScanningStart,
  canTransmit,
} from "../lib";
import { AdmitAction } from "./actions/AdmitAction";
import { CloseAction } from "./actions/CloseAction";
import { CompletenessCheckAction } from "./actions/CompletenessCheckAction";
import { DischargeAction } from "./actions/DischargeAction";
import { FinalReviewReadyAction } from "./actions/FinalReviewReadyAction";
import { FinalReviewStartAction } from "./actions/FinalReviewStartAction";
import { MonitoringUpdateAction } from "./actions/MonitoringUpdateAction";
import { PbefCompleteAction } from "./actions/PbefCompleteAction";
import { PbefStartAction } from "./actions/PbefStartAction";
import { RequestRollbackAction } from "./actions/RequestRollbackAction";
import { RerouteAction } from "./actions/RerouteAction";
import { ScanningCompleteAction } from "./actions/ScanningCompleteAction";
import { ScanningStartAction } from "./actions/ScanningStartAction";
import { TransmitAction } from "./actions/TransmitAction";

type Check = (detail: CaseDetail, user: AuthUser) => boolean;
type ActionComp = React.ComponentType<{
  caseId: string;
  detail: CaseDetail;
  user: AuthUser;
}>;

const ACTIONS: { check: Check; name: string; Component: ActionComp }[] = [
  { check: canAdmit, name: "admit", Component: AdmitAction },
  { check: canDischarge, name: "discharge", Component: DischargeAction },
  { check: canPbefStart, name: "pbef-start", Component: PbefStartAction },
  {
    check: canPbefComplete,
    name: "pbef-complete",
    Component: PbefCompleteAction,
  },
  {
    check: canCompletenessCheck,
    name: "completeness-check",
    Component: CompletenessCheckAction,
  },
  {
    check: canScanningStart,
    name: "scanning-start",
    Component: ScanningStartAction,
  },
  {
    check: canScanningComplete,
    name: "scanning-complete",
    Component: ScanningCompleteAction,
  },
  {
    check: canFinalReviewStart,
    name: "final-review-start",
    Component: FinalReviewStartAction,
  },
  {
    check: canFinalReviewReady,
    name: "final-review-ready",
    Component: FinalReviewReadyAction,
  },
  { check: canTransmit, name: "transmit", Component: TransmitAction },
  {
    check: canMonitoringUpdate,
    name: "monitoring-update",
    Component: MonitoringUpdateAction,
  },
  { check: canReroute, name: "reroute", Component: RerouteAction },
  {
    check: canRequestRollback,
    name: "request-rollback",
    Component: RequestRollbackAction,
  },
  { check: canClose, name: "close", Component: CloseAction },
];

export function ActiveActionsPanel({
  caseId,
  detail,
  user,
}: {
  caseId: string;
  detail: CaseDetail;
  user: AuthUser;
}) {
  const active = ACTIONS.filter(({ check }) => check(detail, user));

  if (active.length === 0) {
    return (
      <section className="rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
        <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
          Actions
        </p>
        <h2>No action needed right now</h2>
        <p className="text-ink-soft">
          This case is waiting on another team or is in a state that
          doesn&apos;t require input from your role.
        </p>
        <p className="mt-[0.85rem] rounded-[14px] border border-line bg-panel-muted p-[0.8rem] text-ink-soft">
          Current owner: {detail.workflow.current_owner_role}
        </p>
        <p className="mt-[0.85rem] rounded-[14px] border border-line bg-panel-muted p-[0.8rem] text-ink-soft">
          Next required action: {detail.workflow.pending_action}
        </p>
      </section>
    );
  }

  return (
    <div className="animate-[revealUp_520ms_ease_both]">
      {active.map(({ name, Component }) => (
        <Component key={name} caseId={caseId} detail={detail} user={user} />
      ))}
    </div>
  );
}
