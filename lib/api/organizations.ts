import { requestJson } from "./client";
import type {
  AuthUser,
  BootstrapOrganizationAdminPayload,
  CreateOrganizationPayload,
  Organization,
  OrganizationListResponse,
  OrganizationUsersResponse,
} from "./types";

export async function getOrganizations(token: string) {
  return requestJson<OrganizationListResponse>("/admin/organizations", {
    token,
  });
}

export async function getOrganizationUsers(
  token: string,
  organizationId: string,
  params: { limit?: number; offset?: number } = {},
) {
  return requestJson<OrganizationUsersResponse>(
    `/admin/organizations/${organizationId}/users`,
    {
      token,
      query: { limit: params.limit ?? 200, offset: params.offset ?? 0 },
    },
  );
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

export async function deleteOrganization(
  token: string,
  organizationId: string,
) {
  return requestJson<void>(`/admin/organizations/${organizationId}`, {
    method: "DELETE",
    token,
  });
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
