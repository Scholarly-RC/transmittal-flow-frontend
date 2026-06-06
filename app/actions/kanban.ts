"use server";

import type { KanbanTransitionResult } from "@/app/workflow/types";
import type { CaseDetail } from "@/lib/api";
import {
  ApiError,
  admitCase,
  closeCase,
  completenessCheckCase,
  createRollbackRequest,
  dischargeCase,
  finalReviewReadyCase,
  finalReviewStartCase,
  getCaseDetail,
  monitoringUpdateCase,
  pbefStartCase,
  queueCompletenessCheckCase,
  rerouteCase,
  scanningCompleteCase,
  scanningStartCase,
  transmitCase,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";

type Payload = Record<string, string>;

function required(value: string | undefined, message: string) {
  if (!value || !value.trim()) throw new Error(message);
  return value.trim();
}

function optional(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function normalizeStatusKey(value: string) {
  return value
    .trim()
    .replace(/[‐‑–—]/g, "-")
    .replace(/\s+/g, " ")
    .toUpperCase();
}

export async function transitionCaseOnKanbanActionV2(
  caseId: string,
  from: string,
  to: string,
  payload: Payload,
): Promise<KanbanTransitionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, message: "Session expired. Sign in again." };
  const fromStatus = normalizeStatusKey(from);
  const toStatus = normalizeStatusKey(to);

  try {
    if (fromStatus === "REGISTERED" && toStatus === "IN-HOUSE") {
      await admitCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case moved to IN-HOUSE." };
    }

    if (fromStatus === "IN-HOUSE" && toStatus === "DISCHARGED") {
      await dischargeCase(caseId, token, {
        discharge_date: required(
          payload.discharge_date,
          "Discharge date is required.",
        ),
        discharge_remarks: optional(payload.discharge_remarks),
      });
      return { ok: true, message: "Case marked as DISCHARGED." };
    }

    if (fromStatus === "IN-HOUSE" && toStatus === "REGISTERED") {
      await createRollbackRequest(caseId, token, {
        reason:
          optional(payload.rollback_reason) ??
          "Requested from Kanban context menu.",
      });
      return {
        ok: true,
        message: "Rollback request submitted (IN-HOUSE -> REGISTERED).",
      };
    }

    if (fromStatus === "DISCHARGED" && toStatus === "IN-HOUSE") {
      await createRollbackRequest(caseId, token, {
        reason:
          optional(payload.rollback_reason) ??
          "Requested from Kanban context menu.",
      });
      return {
        ok: true,
        message: "Rollback request submitted (DISCHARGED -> IN-HOUSE).",
      };
    }

    if (fromStatus === "DISCHARGED" && toStatus === "PBEF IN PROGRESS") {
      await pbefStartCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case moved to PBEF IN PROGRESS." };
    }

    if (
      fromStatus === "PBEF IN PROGRESS" &&
      toStatus === "FOR COMPLETENESS CHECK"
    ) {
      await queueCompletenessCheckCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case moved to FOR COMPLETENESS CHECK." };
    }

    if (fromStatus === "FOR COMPLETENESS CHECK" && toStatus === "COMPLETE") {
      await completenessCheckCase(caseId, token, {
        outcome: "COMPLETE",
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case marked as COMPLETE." };
    }

    if (fromStatus === "COMPLETE" && toStatus === "FOR SCANNING") {
      await scanningStartCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case moved to FOR SCANNING." };
    }

    if (fromStatus === "FOR SCANNING" && toStatus === "SCANNED") {
      await scanningCompleteCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case marked as SCANNED." };
    }

    if (fromStatus === "SCANNED" && toStatus === "FOR FINAL REVIEW") {
      await finalReviewStartCase(caseId, token, {
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case moved to FOR FINAL REVIEW." };
    }

    if (
      fromStatus === "FOR FINAL REVIEW" &&
      toStatus === "READY FOR TRANSMITTAL"
    ) {
      await finalReviewReadyCase(caseId, token, {
        batch_reference: optional(payload.batch_reference),
        remarks: optional(payload.remarks),
        action_date: optional(payload.action_date),
      });
      return { ok: true, message: "Case marked as READY FOR TRANSMITTAL." };
    }

    if (fromStatus === "READY FOR TRANSMITTAL" && toStatus === "TRANSMITTED") {
      const proof = optional(payload.proof_of_transmittal);
      const documentId = optional(payload.document_id);
      if (!proof && !documentId) {
        return {
          ok: false,
          message: "A proof of transmittal file or reference text is required.",
        };
      }

      await transmitCase(caseId, token, {
        date_transmitted: required(
          payload.date_transmitted,
          "Date transmitted is required.",
        ),
        mode_of_transmittal: required(
          payload.mode_of_transmittal,
          "Mode of transmittal is required.",
        ) as "eClaims" | "Physical" | "Both",
        philhealth_branch: required(
          payload.philhealth_branch,
          "PhilHealth branch is required.",
        ),
        reference_number: required(
          payload.reference_number,
          "Reference number is required.",
        ),
        acknowledgement_details: optional(payload.acknowledgement_details),
        proof_of_transmittal: proof,
        transmitted_by: required(
          payload.transmitted_by,
          "Transmitted by is required.",
        ),
        remarks: optional(payload.remarks),
        document_id: documentId,
      });
      return { ok: true, message: "Case marked as TRANSMITTED." };
    }

    if (
      (fromStatus === "TRANSMITTED" ||
        fromStatus === "RECEIVED BY PHIC" ||
        fromStatus === "IN PROCESS" ||
        fromStatus === "APPROVED") &&
      (toStatus === "RECEIVED BY PHIC" ||
        toStatus === "IN PROCESS" ||
        toStatus === "RETURNED / WITH DEFICIENCY" ||
        toStatus === "APPROVED" ||
        toStatus === "PAID / COLLECTED")
    ) {
      await monitoringUpdateCase(caseId, token, {
        status: toStatus as
          | "RECEIVED BY PHIC"
          | "IN PROCESS"
          | "RETURNED / WITH DEFICIENCY"
          | "APPROVED"
          | "PAID / COLLECTED",
        action_date: required(payload.action_date, "Action date is required."),
        remarks: optional(payload.remarks),
        payment_reference: optional(payload.payment_reference),
      });
      return { ok: true, message: "Monitoring status updated." };
    }

    if (fromStatus === "PAID / COLLECTED" && toStatus === "CLOSED") {
      await closeCase(caseId, token, {
        action_date: optional(payload.action_date),
        remarks: optional(payload.remarks),
      });
      return { ok: true, message: "Case marked as CLOSED." };
    }

    if (
      fromStatus === "RETURNED / WITH DEFICIENCY" &&
      (toStatus === "PBEF IN PROGRESS" ||
        toStatus === "FOR COMPLETENESS CHECK" ||
        toStatus === "FOR SCANNING" ||
        toStatus === "FOR FINAL REVIEW")
    ) {
      await rerouteCase(caseId, token, {
        target_sub_status: toStatus as
          | "PBEF IN PROGRESS"
          | "FOR COMPLETENESS CHECK"
          | "FOR SCANNING"
          | "FOR FINAL REVIEW",
        reason: required(payload.reroute_reason, "Reroute reason is required."),
        action_date: required(payload.action_date, "Action date is required."),
      });
      return { ok: true, message: "Case rerouted to preparation." };
    }

    return {
      ok: false,
      message: `Invalid transition (${from} -> ${to}).`,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message };
    }
    if (error instanceof Error) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Unable to process transition." };
  }
}

export async function transitionCaseOnKanbanAction(
  caseId: string,
  from: string,
  to: string,
  payload: Payload,
): Promise<KanbanTransitionResult> {
  return transitionCaseOnKanbanActionV2(caseId, from, to, payload);
}

export async function getCaseDetailForKanbanAction(
  caseId: string,
  organizationId?: string,
): Promise<{
  ok: boolean;
  detail?: CaseDetail;
  message?: string;
}> {
  const token = await getAccessToken();
  if (!token) {
    return { ok: false, message: "Session expired. Sign in again." };
  }

  try {
    const detail = await getCaseDetail(caseId, token, {
      organization_id: organizationId,
    });
    return { ok: true, detail };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Unable to load case details." };
  }
}
