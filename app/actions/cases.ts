"use server";

import { redirect } from "next/navigation";
import {
  ApiError,
  admitCase,
  closeCase,
  completenessCheckCase,
  createCase,
  createRollbackRequest,
  dischargeCase,
  finalReviewReadyCase,
  finalReviewStartCase,
  getCurrentUser,
  monitoringUpdateCase,
  pbefCompleteCase,
  pbefStartCase,
  queueCompletenessCheckCase,
  rerouteCase,
  scanningCompleteCase,
  scanningStartCase,
  transmitCase,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function withMessage(path: string, key: "error" | "notice", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

function nonEmpty(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  return text.length > 0 ? text : undefined;
}

async function requireToken() {
  const token = await getAccessToken();
  if (!token) {
    redirect(withMessage("/login", "error", "Session expired. Sign in again."));
  }
  return token;
}

async function requireNonSuperadmin(path: string) {
  const token = await requireToken();
  const currentUser = await getCurrentUser(token);
  if (currentUser.is_superadmin) {
    redirect(
      withMessage(path, "error", "Super admin cannot perform case operations."),
    );
  }
  return token;
}

function redirectCaseError(caseId: string, message: string): never {
  redirect(withMessage(`/cases/${caseId}`, "error", message));
}

function redirectCaseNotice(caseId: string, message: string): never {
  redirect(withMessage(`/cases/${caseId}`, "notice", message));
}

export async function createCaseAction(formData: FormData) {
  const token = await requireNonSuperadmin("/kanban");

  try {
    await createCase(token, {
      patient_id: String(formData.get("patient_id") ?? "").trim(),
      case_number: String(formData.get("case_number") ?? "").trim(),
      patient_name: String(formData.get("patient_name") ?? "").trim(),
      philhealth_pin: String(formData.get("philhealth_pin") ?? "").trim(),
      membership_category: String(
        formData.get("membership_category") ?? "",
      ).trim(),
      initial_eligibility_check: String(
        formData.get("initial_eligibility_check") ?? "",
      ).trim(),
      attending_physician: String(
        formData.get("attending_physician") ?? "",
      ).trim(),
      ward_unit: String(formData.get("ward_unit") ?? "").trim(),
      admission_date: String(formData.get("admission_date") ?? "").trim(),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirect(withMessage("/kanban", "error", error.message));
    }
    redirect(withMessage("/kanban", "error", "Unable to create case."));
  }

  redirect(withMessage("/kanban", "notice", "Case created successfully."));
}

export async function admitCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await admitCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to admit case.");
  }

  redirectCaseNotice(caseId, "Case moved to IN-HOUSE.");
}

export async function dischargeCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const dischargeDate = String(formData.get("discharge_date") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!dischargeDate) {
    redirectCaseError(caseId, "Discharge date is required.");
  }

  try {
    await dischargeCase(caseId, token, {
      discharge_date: dischargeDate,
      discharge_remarks: nonEmpty(formData.get("discharge_remarks")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to discharge case.");
  }

  redirectCaseNotice(caseId, "Case marked as DISCHARGED.");
}

export async function pbefStartCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await pbefStartCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to start PBEF.");
  }

  redirectCaseNotice(caseId, "Case moved to PBEF IN PROGRESS.");
}

export async function pbefCompleteCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await pbefCompleteCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to complete PBEF.");
  }

  redirectCaseNotice(caseId, "Case moved to PBEF DONE.");
}

export async function queueCompletenessCheckCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await queueCompletenessCheckCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to queue case for completeness check.");
  }

  redirectCaseNotice(caseId, "Case moved to FOR COMPLETENESS CHECK.");
}

export async function completenessMarkCompleteCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await completenessCheckCase(caseId, token, {
      outcome: "COMPLETE",
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to mark case as COMPLETE.");
  }

  redirectCaseNotice(caseId, "Case marked as COMPLETE.");
}

export async function completenessMarkDeficientCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const remarks = String(formData.get("deficiency_remarks") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!remarks) {
    redirectCaseError(caseId, "Deficiency remarks are required.");
  }

  try {
    await completenessCheckCase(caseId, token, {
      outcome: "DEFICIENT",
      remarks,
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to mark case as DEFICIENT.");
  }

  redirectCaseNotice(caseId, "Case marked as DEFICIENT.");
}

export async function scanningStartCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await scanningStartCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to move case to FOR SCANNING.");
  }

  redirectCaseNotice(caseId, "Case moved to FOR SCANNING.");
}

export async function scanningCompleteCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await scanningCompleteCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to mark case as SCANNED.");
  }

  redirectCaseNotice(caseId, "Case marked as SCANNED.");
}

export async function finalReviewStartCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await finalReviewStartCase(caseId, token, {
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to move case to FOR FINAL REVIEW.");
  }

  redirectCaseNotice(caseId, "Case moved to FOR FINAL REVIEW.");
}

export async function finalReviewReadyCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await finalReviewReadyCase(caseId, token, {
      batch_reference: nonEmpty(formData.get("batch_reference")),
      remarks: nonEmpty(formData.get("remarks")),
      action_date: nonEmpty(formData.get("action_date")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to mark case READY FOR TRANSMITTAL.");
  }

  redirectCaseNotice(caseId, "Case marked as READY FOR TRANSMITTAL.");
}

export async function transmitCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const dateTransmitted = String(formData.get("date_transmitted") ?? "").trim();
  const mode = String(formData.get("mode_of_transmittal") ?? "").trim();
  const branch = String(formData.get("philhealth_branch") ?? "").trim();
  const reference = String(formData.get("reference_number") ?? "").trim();
  const proof = nonEmpty(formData.get("proof_of_transmittal"));
  const documentId = nonEmpty(formData.get("document_id"));
  const transmittedBy = String(formData.get("transmitted_by") ?? "").trim();

  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!dateTransmitted || !mode || !branch || !reference || !transmittedBy) {
    redirectCaseError(
      caseId,
      "All required transmittal fields must be filled.",
    );
  }
  if (!proof && !documentId) {
    redirectCaseError(
      caseId,
      "A proof of transmittal file or reference text is required.",
    );
  }

  try {
    await transmitCase(caseId, token, {
      date_transmitted: dateTransmitted,
      mode_of_transmittal: mode as "eClaims" | "Physical" | "Both",
      philhealth_branch: branch,
      reference_number: reference,
      acknowledgement_details: nonEmpty(
        formData.get("acknowledgement_details"),
      ),
      proof_of_transmittal: proof,
      transmitted_by: transmittedBy,
      remarks: nonEmpty(formData.get("remarks")),
      document_id: documentId,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to transmit case.");
  }

  redirectCaseNotice(caseId, "Case marked as TRANSMITTED.");
}

export async function monitoringUpdateCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const status = String(formData.get("monitoring_status") ?? "").trim();
  const actionDate = String(formData.get("action_date") ?? "").trim();
  const remarks = nonEmpty(formData.get("remarks"));
  const paymentReference = nonEmpty(formData.get("payment_reference"));

  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!status || !actionDate) {
    redirectCaseError(
      caseId,
      "Monitoring status and action date are required.",
    );
  }
  if (status === "RETURNED / WITH DEFICIENCY" && !remarks) {
    redirectCaseError(caseId, "Remarks are required for returned cases.");
  }
  if (status === "PAID / COLLECTED" && !paymentReference) {
    redirectCaseError(
      caseId,
      "Payment reference is required for PAID / COLLECTED.",
    );
  }

  try {
    await monitoringUpdateCase(caseId, token, {
      status: status as
        | "RECEIVED BY PHIC"
        | "IN PROCESS"
        | "RETURNED / WITH DEFICIENCY"
        | "APPROVED"
        | "PAID / COLLECTED",
      action_date: actionDate,
      remarks,
      payment_reference: paymentReference,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to update monitoring status.");
  }

  redirectCaseNotice(caseId, "Monitoring status updated.");
}

export async function rerouteCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const target = String(formData.get("target_sub_status") ?? "").trim();
  const reason = String(formData.get("reroute_reason") ?? "").trim();
  const actionDate = String(formData.get("action_date") ?? "").trim();

  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!target || !reason || !actionDate) {
    redirectCaseError(
      caseId,
      "Reroute target, reason, and action date are required.",
    );
  }

  try {
    await rerouteCase(caseId, token, {
      target_sub_status: target as
        | "PBEF IN PROGRESS"
        | "FOR COMPLETENESS CHECK"
        | "FOR SCANNING"
        | "FOR FINAL REVIEW",
      reason,
      action_date: actionDate,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to reroute case.");
  }

  redirectCaseNotice(caseId, "Case rerouted to preparation.");
}

export async function closeCaseAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }

  try {
    await closeCase(caseId, token, {
      action_date: nonEmpty(formData.get("action_date")),
      remarks: nonEmpty(formData.get("remarks")),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to close case.");
  }

  redirectCaseNotice(caseId, "Case marked as CLOSED.");
}

export async function requestRollbackAction(formData: FormData) {
  const token = await requireToken();
  const caseId = String(formData.get("case_id") ?? "").trim();
  const toMainStatus = String(formData.get("to_main_status") ?? "").trim();
  const reason = String(formData.get("rollback_reason") ?? "").trim();
  if (!caseId) {
    redirect(withMessage("/", "error", "Missing case id."));
  }
  if (!toMainStatus || !reason) {
    redirectCaseError(caseId, "Rollback target and reason are required.");
  }

  try {
    await createRollbackRequest(caseId, token, {
      to_main_status: toMainStatus,
      reason,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirectCaseError(caseId, error.message);
    }
    redirectCaseError(caseId, "Unable to submit rollback request.");
  }

  redirectCaseNotice(
    caseId,
    "Rollback request submitted for supervisor review.",
  );
}
