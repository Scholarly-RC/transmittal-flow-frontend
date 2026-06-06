import type { AuthUser, CaseDetail } from "@/lib/api";

export type { CaseDetail };

export type ActionProps = {
  caseId: string;
  detail: CaseDetail;
  user: AuthUser;
};

export const WORKFLOW_STAGES = [
  "REGISTERED",
  "IN-HOUSE",
  "DISCHARGED",
  "FOR CLAIMS PREPARATION",
  "TRANSMITTED",
  "FOR MONITORING",
  "CLOSED",
] as const;

export function formatDate(value: string | null): string {
  if (!value) return "--";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function blockedReason(
  enabled: boolean,
  expectedRole: string,
  _currentRole: string | null,
  requiredState: string,
): string | null {
  if (enabled) return null;
  return `Requires role: ${expectedRole}. Case must be in: ${requiredState}.`;
}

export function canAdmit(detail: CaseDetail, user: AuthUser) {
  return user.role === "WARD" && detail.workflow.main_status === "REGISTERED";
}

export function canDischarge(detail: CaseDetail, user: AuthUser) {
  return user.role === "WARD" && detail.workflow.main_status === "IN-HOUSE";
}

export function canPbefStart(detail: CaseDetail, user: AuthUser) {
  return user.role === "CLAIMS" && detail.workflow.main_status === "DISCHARGED";
}

export function canPbefComplete(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "PBEF IN PROGRESS"
  );
}

export function canCompletenessCheck(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "FOR COMPLETENESS CHECK"
  );
}

export function canScanningStart(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "COMPLETE"
  );
}

export function canScanningComplete(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "FOR SCANNING"
  );
}

export function canFinalReviewStart(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "SCANNED"
  );
}

export function canFinalReviewReady(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "CLAIMS_SUPERVISOR" &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "FOR FINAL REVIEW"
  );
}

export function canTransmit(detail: CaseDetail, user: AuthUser) {
  return (
    (user.role === "LIAISON" || user.role === "CLAIMS") &&
    detail.workflow.main_status === "FOR CLAIMS PREPARATION" &&
    detail.workflow.sub_status === "READY FOR TRANSMITTAL"
  );
}

export function canMonitoringUpdate(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "MONITORING" &&
    (detail.workflow.main_status === "TRANSMITTED" ||
      detail.workflow.main_status === "FOR MONITORING")
  );
}

export function canReroute(detail: CaseDetail, user: AuthUser) {
  return (
    (user.role === "CLAIMS" ||
      user.role === "CLAIMS_SUPERVISOR" ||
      user.role === "MONITORING") &&
    (detail.workflow.sub_status === "DEFICIENT" ||
      detail.workflow.sub_status === "RETURNED / WITH DEFICIENCY")
  );
}

export function canClose(detail: CaseDetail, user: AuthUser) {
  return (
    user.role === "MONITORING" &&
    detail.workflow.main_status === "FOR MONITORING" &&
    detail.workflow.sub_status === "PAID / COLLECTED"
  );
}

export function rollbackTargetForCase(detail: CaseDetail): string | null {
  const currentMain = detail.workflow.main_status;
  const currentSub = detail.workflow.sub_status;
  const lastTouch = [...detail.history]
    .reverse()
    .find(
      (entry) =>
        entry.new_main_status === currentMain &&
        entry.new_sub_status === currentSub,
    );
  if (!lastTouch || !lastTouch.previous_main_status) return null;

  const previousMain = lastTouch.previous_main_status;
  let previousSub = lastTouch.previous_sub_status;

  if (
    currentMain === "FOR CLAIMS PREPARATION" &&
    currentSub === "FOR COMPLETENESS CHECK" &&
    previousMain === "FOR CLAIMS PREPARATION" &&
    previousSub === "PBEF DONE"
  ) {
    previousSub = "PBEF IN PROGRESS";
  }

  return previousSub || previousMain;
}

export function canRequestRollback(detail: CaseDetail, user: AuthUser) {
  if (!rollbackTargetForCase(detail)) return false;
  if (!user.role) return false;
  return [
    "REGISTRATION",
    "WARD",
    "BILLING",
    "CLAIMS",
    "CLAIMS_SUPERVISOR",
    "LIAISON",
    "MONITORING",
  ].includes(user.role);
}
