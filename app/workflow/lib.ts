import type { AuthUser, QueueItem } from "@/lib/api";
import type {
  KanbanCard,
  KanbanColumnKey,
  KanbanGroupKey,
  KanbanTransitionFormKind,
  KanbanTransitionRequest,
} from "./types";

export const KANBAN_COLUMNS: Array<{
  key: KanbanColumnKey;
  label: string;
  group: KanbanGroupKey;
}> = [
  { key: "REGISTERED", label: "Registered", group: "pre_claims" },
  { key: "IN-HOUSE", label: "In-House", group: "pre_claims" },
  { key: "DISCHARGED", label: "Discharged", group: "pre_claims" },
  {
    key: "PBEF IN PROGRESS",
    label: "PBEF In Progress",
    group: "claims_preparation",
  },
  {
    key: "FOR COMPLETENESS CHECK",
    label: "For Completeness Check",
    group: "claims_preparation",
  },
  { key: "COMPLETE", label: "Complete", group: "claims_preparation" },
  {
    key: "FOR SCANNING",
    label: "For Scanning",
    group: "claims_preparation",
  },
  { key: "SCANNED", label: "Scanned", group: "claims_preparation" },
  {
    key: "FOR FINAL REVIEW",
    label: "For Final Review",
    group: "claims_preparation",
  },
  {
    key: "READY FOR TRANSMITTAL",
    label: "Ready For Transmittal",
    group: "claims_preparation",
  },
  { key: "TRANSMITTED", label: "Transmitted", group: "transmittal" },
  {
    key: "RECEIVED BY PHIC",
    label: "Received By PHIC",
    group: "post_transmittal",
  },
  { key: "IN PROCESS", label: "In Process", group: "post_transmittal" },
  {
    key: "RETURNED / WITH DEFICIENCY",
    label: "Returned / With Deficiency",
    group: "post_transmittal",
  },
  { key: "APPROVED", label: "Approved", group: "post_transmittal" },
  {
    key: "PAID / COLLECTED",
    label: "Paid / Collected",
    group: "post_transmittal",
  },
  { key: "CLOSED", label: "Closed", group: "post_transmittal" },
];

export const KANBAN_GROUPS: Array<{ key: KanbanGroupKey; label: string }> = [
  { key: "pre_claims", label: "Pre-Claims" },
  { key: "claims_preparation", label: "Claims Preparation" },
  { key: "transmittal", label: "Transmittal" },
  { key: "post_transmittal", label: "Post-Transmittal" },
];

const ALLOWED_COLUMNS = new Set(KANBAN_COLUMNS.map((item) => item.key));

function toColumnKey(item: QueueItem): KanbanColumnKey | null {
  const status = (item.sub_status || item.main_status) as KanbanColumnKey;
  return ALLOWED_COLUMNS.has(status) ? status : null;
}

export function buildKanbanCards(items: QueueItem[]): KanbanCard[] {
  const cards: KanbanCard[] = [];
  for (const item of items) {
    const columnKey = toColumnKey(item);
    if (!columnKey) continue;
    const statusSummary = item.sub_status
      ? `${item.main_status} / ${item.sub_status}`
      : item.main_status;
    cards.push({
      cardId: item.id,
      caseId: item.case_id,
      caseNumber: item.case_number,
      patientName: item.patient_name,
      owner: item.owner,
      pendingAction: statusSummary,
      daysInStage: item.days_in_stage,
      hasDeficiency: item.has_deficiency_flag || item.is_deficient,
      isReturned: item.is_returned,
      hasPendingRollbackRequest: item.has_pending_rollback_request,
      columnKey,
      source: item,
    });
  }
  return cards;
}

type TransitionConfig = {
  roles: string[];
  formKind: KanbanTransitionFormKind | null;
};

function formatRoleName(role: string) {
  return role.replaceAll("_", " ");
}

function joinRoleNames(roles: string[]) {
  const names = roles.map(formatRoleName);
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} or ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, or ${names[names.length - 1]}`;
}

const TRANSITIONS: Record<string, TransitionConfig> = {
  "REGISTERED->IN-HOUSE": { roles: ["WARD"], formKind: null },
  "IN-HOUSE->DISCHARGED": { roles: ["WARD"], formKind: "discharge" },
  "DISCHARGED->PBEF IN PROGRESS": {
    roles: ["CLAIMS"],
    formKind: "pbef_start",
  },
  "PBEF IN PROGRESS->FOR COMPLETENESS CHECK": {
    roles: ["CLAIMS"],
    formKind: "pbef_complete",
  },
  "FOR COMPLETENESS CHECK->COMPLETE": {
    roles: ["CLAIMS_SUPERVISOR"],
    formKind: null,
  },
  "COMPLETE->FOR SCANNING": { roles: ["CLAIMS"], formKind: null },
  "FOR SCANNING->SCANNED": { roles: ["CLAIMS"], formKind: null },
  "SCANNED->FOR FINAL REVIEW": {
    roles: ["CLAIMS_SUPERVISOR"],
    formKind: null,
  },
  "FOR FINAL REVIEW->READY FOR TRANSMITTAL": {
    roles: ["CLAIMS_SUPERVISOR"],
    formKind: "final_review_ready",
  },
  "READY FOR TRANSMITTAL->TRANSMITTED": {
    roles: ["LIAISON", "CLAIMS"],
    formKind: "transmit",
  },
  "TRANSMITTED->RECEIVED BY PHIC": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "TRANSMITTED->IN PROCESS": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "TRANSMITTED->RETURNED / WITH DEFICIENCY": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "TRANSMITTED->APPROVED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "TRANSMITTED->PAID / COLLECTED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "RECEIVED BY PHIC->IN PROCESS": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "RECEIVED BY PHIC->RETURNED / WITH DEFICIENCY": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "RECEIVED BY PHIC->APPROVED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "RECEIVED BY PHIC->PAID / COLLECTED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "IN PROCESS->RETURNED / WITH DEFICIENCY": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "IN PROCESS->APPROVED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "IN PROCESS->PAID / COLLECTED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "APPROVED->PAID / COLLECTED": {
    roles: ["MONITORING"],
    formKind: "monitoring_update",
  },
  "PAID / COLLECTED->CLOSED": { roles: ["MONITORING"], formKind: "close" },
  "RETURNED / WITH DEFICIENCY->PBEF IN PROGRESS": {
    roles: ["CLAIMS", "CLAIMS_SUPERVISOR", "MONITORING"],
    formKind: "reroute",
  },
  "RETURNED / WITH DEFICIENCY->FOR COMPLETENESS CHECK": {
    roles: ["CLAIMS", "CLAIMS_SUPERVISOR", "MONITORING"],
    formKind: "reroute",
  },
  "RETURNED / WITH DEFICIENCY->FOR SCANNING": {
    roles: ["CLAIMS", "CLAIMS_SUPERVISOR", "MONITORING"],
    formKind: "reroute",
  },
  "RETURNED / WITH DEFICIENCY->FOR FINAL REVIEW": {
    roles: ["CLAIMS", "CLAIMS_SUPERVISOR", "MONITORING"],
    formKind: "reroute",
  },
};

export function getSingleNextTransitionTarget(
  from: KanbanColumnKey,
): KanbanColumnKey | null {
  const nextTargets = KANBAN_COLUMNS.map((column) => column.key).filter((to) =>
    Boolean(TRANSITIONS[`${from}->${to}`]),
  );
  return nextTargets.length === 1 ? nextTargets[0] : null;
}

export function getTransitionConfig(
  user: AuthUser,
  from: KanbanColumnKey,
  to: KanbanColumnKey,
) {
  const key = `${from}->${to}`;
  const transition = TRANSITIONS[key];
  if (!transition) {
    return {
      allowed: false,
      reason: `This card cannot be moved from ${from} to ${to}.`,
    };
  }
  if (!user.role || !transition.roles.includes(user.role)) {
    const allowedRoles = joinRoleNames(transition.roles);
    return {
      allowed: false,
      reason: `Only ${allowedRoles} can move this card from ${from} to ${to}.`,
    };
  }
  return { allowed: true, formKind: transition.formKind };
}

export function buildTransitionPayload(
  request: KanbanTransitionRequest,
): Record<string, string> {
  return {
    case_id: request.caseId,
    from_status: request.from,
    to_status: request.to,
    ...request.payload,
  };
}
