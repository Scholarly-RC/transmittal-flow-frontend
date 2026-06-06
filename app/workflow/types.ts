import type { QueueItem } from "@/lib/api";

export type KanbanGroupKey =
  | "pre_claims"
  | "claims_preparation"
  | "transmittal"
  | "post_transmittal";

export type KanbanColumnKey =
  | "REGISTERED"
  | "IN-HOUSE"
  | "DISCHARGED"
  | "PBEF IN PROGRESS"
  | "FOR COMPLETENESS CHECK"
  | "COMPLETE"
  | "FOR SCANNING"
  | "SCANNED"
  | "FOR FINAL REVIEW"
  | "READY FOR TRANSMITTAL"
  | "TRANSMITTED"
  | "RECEIVED BY PHIC"
  | "IN PROCESS"
  | "RETURNED / WITH DEFICIENCY"
  | "APPROVED"
  | "PAID / COLLECTED"
  | "CLOSED";

export type KanbanCard = {
  cardId: string;
  caseId: string;
  caseNumber: string;
  patientName: string;
  owner: string;
  pendingAction: string;
  daysInStage: number;
  hasDeficiency: boolean;
  isReturned: boolean;
  hasPendingRollbackRequest: boolean;
  columnKey: KanbanColumnKey;
  source: QueueItem;
};

export type KanbanTransitionRequest = {
  caseId: string;
  from: KanbanColumnKey;
  to: KanbanColumnKey;
  payload: Record<string, string>;
};

export type KanbanPendingTransition = {
  card: KanbanCard;
  from: KanbanColumnKey;
  to: KanbanColumnKey;
};

export type KanbanTransitionResult = {
  ok: boolean;
  message: string;
};

export type KanbanTransitionFormKind =
  | "pbef_start"
  | "pbef_complete"
  | "final_review_ready"
  | "transmit"
  | "monitoring_update"
  | "close"
  | "reroute"
  | "discharge";
