import { requestJson } from "./client";
import type {
  CaseDetail,
  CaseListItem,
  CaseSummary,
  ManagementAging,
  ManagementSummary,
  QueueResponse,
  RollbackRequest,
  RollbackRequestListResponse,
} from "./types";

type QueueName = "preparation" | "transmittal" | "monitoring";

type QueueParams = {
  search?: string;
  owner?: string;
  organization_id?: string;
  include_closed?: boolean;
  sort?: "last_updated_at" | "days_in_stage";
  order?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

export type CaseListFilters = {
  search?: string;
  main_status?: string;
  sub_status?: string;
  owner_role?: string;
  ward_unit?: string;
  attending_physician?: string;
  admitted_from?: string;
  admitted_to?: string;
  discharged_from?: string;
  discharged_to?: string;
  transmitted_from?: string;
  transmitted_to?: string;
};

export type CaseCreatePayload = {
  patient_id: string;
  case_number: string;
  patient_name: string;
  philhealth_pin: string;
  membership_category: string;
  initial_eligibility_check: string;
  attending_physician: string;
  ward_unit: string;
  admission_date: string;
};

type StatusActionPayload = {
  remarks?: string;
  action_date?: string;
};

type DischargePayload = {
  discharge_date: string;
  discharge_remarks?: string;
};

type CompletenessOutcome = "COMPLETE" | "DEFICIENT";

type CompletenessCheckPayload = {
  outcome: CompletenessOutcome;
  remarks?: string;
  action_date?: string;
};

type FinalReviewReadyPayload = {
  batch_reference?: string;
  remarks?: string;
  action_date?: string;
};

type TransmitCasePayload = {
  date_transmitted: string;
  mode_of_transmittal: "eClaims" | "Physical" | "Both";
  philhealth_branch: string;
  reference_number: string;
  acknowledgement_details?: string;
  proof_of_transmittal?: string;
  transmitted_by: string;
  remarks?: string;
  document_id?: string;
};

type MonitoringStatusPayload =
  | "RECEIVED BY PHIC"
  | "IN PROCESS"
  | "RETURNED / WITH DEFICIENCY"
  | "APPROVED"
  | "PAID / COLLECTED";

type MonitoringUpdatePayload = {
  status: MonitoringStatusPayload;
  action_date: string;
  remarks?: string;
  payment_reference?: string;
};

type ReroutePayload = {
  target_sub_status:
    | "PBEF IN PROGRESS"
    | "FOR COMPLETENESS CHECK"
    | "FOR SCANNING"
    | "FOR FINAL REVIEW";
  reason: string;
  action_date: string;
};

export async function getQueue(
  queueName: QueueName,
  token: string,
  params: QueueParams = {},
) {
  return requestJson<QueueResponse>(`/cases/queues/${queueName}`, {
    token,
    query: {
      search: params.search,
      owner: params.owner,
      organization_id: params.organization_id,
      include_closed: params.include_closed,
      sort: params.sort ?? "days_in_stage",
      order: params.order ?? "desc",
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
    },
  });
}

export async function getDashboardData(token: string) {
  const summary = await requestJson<CaseSummary>("/cases/summary", { token });
  return { summary };
}

export async function getCaseDetail(
  caseId: string,
  token: string,
  params: { organization_id?: string } = {},
) {
  return requestJson<CaseDetail>(`/cases/${caseId}`, {
    token,
    query: {
      organization_id: params.organization_id,
    },
  });
}

export async function createCase(token: string, payload: CaseCreatePayload) {
  return requestJson<CaseListItem>("/cases", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function admitCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/admit`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function dischargeCase(
  caseId: string,
  token: string,
  payload: DischargePayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/discharge`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function pbefStartCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/preparation/pbef/start`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function pbefCompleteCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/pbef/complete`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function queueCompletenessCheckCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/pbef/complete`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function completenessCheckCase(
  caseId: string,
  token: string,
  payload: CompletenessCheckPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/completeness/check`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function scanningStartCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/scanning/start`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function scanningCompleteCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/scanning/complete`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function finalReviewStartCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/final-review/start`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function finalReviewReadyCase(
  caseId: string,
  token: string,
  payload: FinalReviewReadyPayload,
) {
  return requestJson<CaseListItem>(
    `/cases/${caseId}/preparation/final-review/ready`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function transmitCase(
  caseId: string,
  token: string,
  payload: TransmitCasePayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/transmit`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function monitoringUpdateCase(
  caseId: string,
  token: string,
  payload: MonitoringUpdatePayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/monitoring/update`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function rerouteCase(
  caseId: string,
  token: string,
  payload: ReroutePayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/reroute`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function closeCase(
  caseId: string,
  token: string,
  payload: StatusActionPayload,
) {
  return requestJson<CaseListItem>(`/cases/${caseId}/close`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function createRollbackRequest(
  caseId: string,
  token: string,
  payload: { to_main_status?: string; to_sub_status?: string; reason: string },
) {
  return requestJson<RollbackRequest>(`/cases/${caseId}/rollback-requests`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function listRollbackRequests(
  token: string,
  params: {
    decision?: "PENDING" | "APPROVED" | "REJECTED";
    case_id?: string;
  } = {},
) {
  return requestJson<RollbackRequestListResponse>("/rollback-requests", {
    token,
    query: {
      decision: params.decision,
      case_id: params.case_id,
    },
  });
}

export async function approveRollbackRequest(
  requestId: string,
  token: string,
  payload: { decision_notes?: string },
) {
  return requestJson<RollbackRequest>(
    `/rollback-requests/${requestId}/approve`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function rejectRollbackRequest(
  requestId: string,
  token: string,
  payload: { decision_notes?: string },
) {
  return requestJson<RollbackRequest>(
    `/rollback-requests/${requestId}/reject`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}

export async function getManagementAging(
  token: string,
  params: { organization_id?: string } = {},
) {
  return requestJson<ManagementAging>("/cases/management/aging", {
    token,
    query: {
      organization_id: params.organization_id,
    },
  });
}

export async function getManagementSummary(
  token: string,
  params: { organization_id?: string } = {},
) {
  return requestJson<ManagementSummary>("/cases/management/summary", {
    token,
    query: {
      organization_id: params.organization_id,
    },
  });
}
