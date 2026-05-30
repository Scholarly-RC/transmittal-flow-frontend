export const apiBaseUrl =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type AuthTokenResponse = {
  access_token: string;
  token_type: string;
};

export type AuthUser = {
  id: string;
  organization_id: string;
  username: string;
  role: string;
  name: string | null;
  is_superadmin: boolean;
  is_active: boolean;
  created_at: string;
};

export type CaseSummary = {
  all_active_claims: number;
  registered_cases: number;
  in_house_cases: number;
  discharged_cases: number;
  cases_in_pbef_preparation: number;
  cases_for_completeness_check: number;
  deficient_cases: number;
  cases_for_scanning: number;
  cases_for_final_review: number;
  ready_for_transmittal_cases: number;
  transmitted_cases: number;
  returned_claims: number;
  approved_claims: number;
  paid_collected_claims: number;
  closed_claims: number;
};

export type QueueItem = {
  id: string;
  case_id: string;
  case_number: string;
  patient_name: string;
  philhealth_pin: string;
  membership_category: string;
  ward_unit: string;
  attending_physician: string;
  main_status: string;
  sub_status: string | null;
  current_stage: string;
  current_owner_role: string;
  owner: string;
  admission_date: string;
  discharge_date: string | null;
  date_transmitted: string | null;
  last_updated_at: string;
  days_in_stage: number;
  has_deficiency_flag: boolean;
  has_pending_rollback_request: boolean;
  pending_action: string;
  is_deficient: boolean;
  is_returned: boolean;
};

export type QueueResponse = {
  queue: string;
  items: QueueItem[];
  total: number;
};

export type CaseListItem = {
  id: string;
  case_number: string;
  patient_name: string;
  ward_unit: string;
  attending_physician: string;
  main_status: string;
  sub_status: string | null;
  current_owner_role: string;
  admission_date: string;
  discharge_date: string | null;
};

export type CaseListResponse = {
  items: CaseListItem[];
  total: number;
};

export type HistoryEntry = {
  id: number;
  action_type: string;
  previous_main_status: string | null;
  previous_sub_status: string | null;
  new_main_status: string;
  new_sub_status: string | null;
  updated_by_id: string;
  updated_by_user_id: string | null;
  updated_by_role: string;
  updated_by_name: string | null;
  remarks: string | null;
  metadata_json: string | null;
  created_at: string;
};

export type CaseDocument = {
  id: string;
  case_id: string;
  document_type: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  uploaded_by_id: string | null;
  created_at: string;
};

export type Transmittal = {
  id: number;
  date_transmitted: string;
  mode_of_transmittal: string;
  philhealth_branch: string;
  reference_number: string;
  acknowledgement_details: string | null;
  proof_of_transmittal: string;
  transmitted_by: string;
  document_id: string | null;
  created_at: string;
};

export type CaseDetail = {
  case: {
    id: string;
    patient_id: string;
    case_number: string;
    patient_name: string;
    philhealth_pin: string;
    membership_category: string;
    initial_eligibility_check: string;
    attending_physician: string;
    ward_unit: string;
  };
  workflow: {
    main_status: string;
    sub_status: string | null;
    current_owner_role: string;
    pending_action: string;
    is_deficient: boolean;
    is_returned: boolean;
    remarks: string | null;
    deficiency_reason: string | null;
    return_reason: string | null;
  };
  milestones: {
    admission_date: string;
    discharge_date: string | null;
    discharge_remarks: string | null;
    created_at: string;
    updated_at: string;
    closure_date: string | null;
  };
  preparation: {
    pbef_started_at: string | null;
    pbef_completed_at: string | null;
    completeness_checked_at: string | null;
    scanning_date: string | null;
    final_review_date: string | null;
    batch_reference: string | null;
  };
  transmittals: Transmittal[];
  monitoring: {
    date_transmitted: string | null;
    philhealth_branch: string | null;
    monitoring_updated_at: string | null;
    approval_date: string | null;
    payment_date: string | null;
    payment_reference: string | null;
    latest_status: string | null;
    latest_status_date: string | null;
    is_terminal: boolean;
    requires_reroute: boolean;
    next_follow_up_action: string;
  };
  progress: {
    phase: string;
    queue: string;
    pending_action: string;
    preparation: {
      current_step: string | null;
      completed_steps: number;
      total_steps: number;
      is_ready_for_transmittal: boolean;
    };
  };
  follow_up: {
    requires_follow_up: boolean;
    follow_up_reason: string | null;
    assigned_owner: string;
    recommended_action: string;
  };
  rollback_requests: RollbackRequest[];
  history: HistoryEntry[];
};

export type RollbackRequest = {
  id: string;
  organization_id: string;
  case_id: string;
  from_main_status: string;
  from_sub_status: string | null;
  to_main_status: string;
  to_sub_status: string | null;
  reason: string;
  requested_by_user_id: string;
  requested_by_role: string;
  requested_at: string;
  decision: "PENDING" | "APPROVED" | "REJECTED";
  decided_by_user_id: string | null;
  decided_by_role: string | null;
  decided_at: string | null;
  decision_notes: string | null;
};

export type RollbackRequestListResponse = {
  items: RollbackRequest[];
  total: number;
  limit: number;
  offset: number;
};

export type ManagementAgingBucket = {
  label: string;
  min_days: number;
  max_days: number | null;
  count: number;
};

export type ManagementAging = {
  generated_at: string;
  total_active_cases: number;
  delayed_cases: number;
  delayed_by_queue: Record<string, number>;
  buckets: ManagementAgingBucket[];
};

export type ManagementQueueSummary = {
  queue: string;
  total_cases: number;
  delayed_cases: number;
  deficient_cases: number;
  returned_cases: number;
};

export type ManagementSummary = {
  total_active_cases: number;
  total_delayed_cases: number;
  queues: ManagementQueueSummary[];
};

type QueueName = "preparation" | "transmittal" | "monitoring";
type QueueParams = {
  search?: string;
  owner?: string;
  sort?: "last_updated_at" | "days_in_stage";
  order?: "asc" | "desc";
  limit?: number;
  offset?: number;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH";
  token?: string;
  body?: unknown;
  query?: Record<string, string | number | undefined>;
};

function buildUrl(
  path: string,
  query?: Record<string, string | number | undefined>,
) {
  const url = new URL(path, apiBaseUrl);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

function extractErrorMessage(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === "object" &&
    "detail" in payload &&
    typeof payload.detail === "string"
  ) {
    return payload.detail;
  }
  return fallback;
}

async function requestJson<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const raw = await response.text();
  const payload = raw ? (JSON.parse(raw) as unknown) : null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      extractErrorMessage(
        payload,
        `Request failed: ${response.status} ${response.statusText}`,
      ),
    );
  }

  return payload as T;
}

export type AuthUserListResponse = {
  items: AuthUser[];
  total: number;
  limit: number;
  offset: number;
};

export type RegisterUserPayload = {
  username: string;
  password: string;
  role: string;
  name?: string;
  organization_id?: string;
  is_superadmin?: boolean;
};

export type UpdateUserPayload = {
  role?: string;
  is_active?: boolean;
  name?: string | null;
};

export async function loginWithPassword(username: string, password: string) {
  return requestJson<AuthTokenResponse>("/auth/login", {
    method: "POST",
    body: { username, password },
  });
}

export async function getCurrentUser(token: string) {
  return requestJson<AuthUser>("/auth/me", { token });
}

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
      sort: params.sort ?? "days_in_stage",
      order: params.order ?? "desc",
      limit: params.limit ?? 50,
      offset: params.offset ?? 0,
    },
  });
}

export type DashboardQueueFilters = {
  search?: string;
  owner?: string;
  sort?: "last_updated_at" | "days_in_stage";
  order?: "asc" | "desc";
  limit?: number;
};

export type DashboardQueueFilterSet = {
  preparation?: DashboardQueueFilters;
  transmittal?: DashboardQueueFilters;
  monitoring?: DashboardQueueFilters;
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

export async function getDashboardData(
  token: string,
  filters: DashboardQueueFilterSet & { caseList?: CaseListFilters } = {},
) {
  const preparationFilters = filters.preparation ?? {};
  const transmittalFilters = filters.transmittal ?? {};
  const monitoringFilters = filters.monitoring ?? {};
  const caseListFilters = filters.caseList ?? {};

  const [
    summary,
    preparationQueue,
    transmittalQueue,
    monitoringQueue,
    cases,
    managementAging,
    managementSummary,
  ] = await Promise.all([
    requestJson<CaseSummary>("/cases/summary", { token }),
    getQueue("preparation", token, {
      search: preparationFilters.search,
      owner: preparationFilters.owner,
      sort: preparationFilters.sort ?? "days_in_stage",
      order: preparationFilters.order ?? "desc",
      limit: preparationFilters.limit ?? 8,
    }),
    getQueue("transmittal", token, {
      search: transmittalFilters.search,
      owner: transmittalFilters.owner,
      sort: transmittalFilters.sort ?? "days_in_stage",
      order: transmittalFilters.order ?? "desc",
      limit: transmittalFilters.limit ?? 8,
    }),
    getQueue("monitoring", token, {
      search: monitoringFilters.search,
      owner: monitoringFilters.owner,
      sort: monitoringFilters.sort ?? "days_in_stage",
      order: monitoringFilters.order ?? "desc",
      limit: monitoringFilters.limit ?? 8,
    }),
    requestJson<CaseListResponse>("/cases", {
      token,
      query: {
        search: caseListFilters.search,
        main_status: caseListFilters.main_status,
        sub_status: caseListFilters.sub_status,
        owner_role: caseListFilters.owner_role,
        ward_unit: caseListFilters.ward_unit,
        attending_physician: caseListFilters.attending_physician,
        admitted_from: caseListFilters.admitted_from,
        admitted_to: caseListFilters.admitted_to,
        discharged_from: caseListFilters.discharged_from,
        discharged_to: caseListFilters.discharged_to,
        transmitted_from: caseListFilters.transmitted_from,
        transmitted_to: caseListFilters.transmitted_to,
      },
    }),
    requestJson<ManagementAging>("/cases/management/aging", { token }),
    requestJson<ManagementSummary>("/cases/management/summary", { token }),
  ]);

  return {
    summary,
    preparationQueue,
    transmittalQueue,
    monitoringQueue,
    cases,
    managementAging,
    managementSummary,
  };
}

export async function getCaseDetail(caseId: string, token: string) {
  return requestJson<CaseDetail>(`/cases/${caseId}`, { token });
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
    `/cases/${caseId}/preparation/completeness/queue`,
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

export async function getManagementAging(token: string) {
  return requestJson<ManagementAging>("/cases/management/aging", { token });
}

export async function getManagementSummary(token: string) {
  return requestJson<ManagementSummary>("/cases/management/summary", { token });
}

export async function getUsers(
  token: string,
  params: { limit?: number; offset?: number } = {},
) {
  return requestJson<AuthUserListResponse>("/auth/users", {
    token,
    query: { limit: params.limit ?? 200, offset: params.offset ?? 0 },
  });
}

export async function registerUser(
  token: string,
  payload: RegisterUserPayload,
) {
  return requestJson<AuthUser>("/auth/register", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateUser(
  token: string,
  userId: string,
  payload: UpdateUserPayload,
) {
  return requestJson<AuthUser>(`/auth/users/${userId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export type Organization = {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
};

export type OrganizationListResponse = {
  items: Organization[];
  total: number;
};

export type CreateOrganizationPayload = {
  name: string;
};

export type BootstrapOrganizationAdminPayload = {
  username: string;
  password: string;
  name?: string;
};

export async function getOrganizations(token: string) {
  return requestJson<OrganizationListResponse>("/admin/organizations", {
    token,
  });
}

export async function createOrganization(
  token: string,
  payload: CreateOrganizationPayload,
) {
  return requestJson<Organization>("/admin/organizations", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function deactivateOrganization(
  token: string,
  organizationId: string,
) {
  return requestJson<Organization>(
    `/admin/organizations/${organizationId}/deactivate`,
    {
      method: "PATCH",
      token,
    },
  );
}

export async function bootstrapOrganizationAdmin(
  token: string,
  organizationId: string,
  payload: BootstrapOrganizationAdminPayload,
) {
  return requestJson<AuthUser>(
    `/admin/organizations/${organizationId}/bootstrap-admin`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}
