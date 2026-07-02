export type AuthTokenResponse = {
  access_token: string;
  token_type: string;
};

export type AuthUser = {
  id: string;
  organization_id: string | null;
  organization_name: string | null;
  username: string;
  role: string | null;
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

export type Organization = {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  member_count: number;
};

export type OrganizationListResponse = {
  items: Organization[];
  total: number;
};

export type OrganizationUsersResponse = {
  organization: Organization;
  items: AuthUser[];
  total: number;
  limit: number;
  offset: number;
};

export type CreateOrganizationPayload = {
  name: string;
};

export type BootstrapOrganizationAdminPayload = {
  username: string;
  password: string;
  name?: string;
};
