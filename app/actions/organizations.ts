"use server";

import { redirect } from "next/navigation";
import {
  ApiError,
  bootstrapOrganizationAdmin,
  createOrganization,
  deactivateOrganization,
  deleteOrganization,
} from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

function withMessage(path: string, key: "error" | "notice", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

async function requireToken() {
  const token = await getAccessToken();
  if (!token) redirect("/login");
  return token;
}

const PAGE_PATH = "/admin/organizations";

export async function createOrganizationAction(formData: FormData) {
  const token = await requireToken();
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    redirect(withMessage(PAGE_PATH, "error", "Organization name is required."));
  }

  try {
    await createOrganization(token, { name });
    redirect(
      withMessage(PAGE_PATH, "notice", `Organization "${name}" created.`),
    );
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError) {
      redirect(withMessage(PAGE_PATH, "error", error.message));
    }
    redirect(withMessage(PAGE_PATH, "error", "Failed to create organization."));
  }
}

export async function deactivateOrganizationAction(formData: FormData) {
  const token = await requireToken();
  const organizationId = String(formData.get("organization_id") ?? "").trim();

  if (!organizationId) {
    redirect(withMessage(PAGE_PATH, "error", "Invalid organization ID."));
  }

  try {
    await deactivateOrganization(token, organizationId);
    redirect(withMessage(PAGE_PATH, "notice", "Organization deactivated."));
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError) {
      redirect(withMessage(PAGE_PATH, "error", error.message));
    }
    redirect(
      withMessage(PAGE_PATH, "error", "Failed to deactivate organization."),
    );
  }
}

export async function deleteOrganizationAction(formData: FormData) {
  const token = await requireToken();
  const organizationId = String(formData.get("organization_id") ?? "").trim();

  if (!organizationId) {
    redirect(withMessage(PAGE_PATH, "error", "Invalid organization ID."));
  }

  try {
    await deleteOrganization(token, organizationId);
    redirect(withMessage(PAGE_PATH, "notice", "Organization deleted."));
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError) {
      redirect(withMessage(PAGE_PATH, "error", error.message));
    }
    redirect(withMessage(PAGE_PATH, "error", "Failed to delete organization."));
  }
}

export async function bootstrapOrganizationAdminAction(formData: FormData) {
  const token = await requireToken();
  const organizationId = String(formData.get("organization_id") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
  const nameRaw = String(formData.get("name") ?? "").trim();
  const name = nameRaw || undefined;

  if (!organizationId || !username || !password) {
    redirect(
      withMessage(
        PAGE_PATH,
        "error",
        "Organization, username, and password are required.",
      ),
    );
  }

  try {
    await bootstrapOrganizationAdmin(token, organizationId, {
      username,
      password,
      name,
    });
    redirect(
      withMessage(
        PAGE_PATH,
        "notice",
        `Bootstrap admin "${username}" created.`,
      ),
    );
  } catch (error) {
    if (isNextRedirectError(error)) throw error;
    if (error instanceof ApiError) {
      redirect(withMessage(PAGE_PATH, "error", error.message));
    }
    redirect(withMessage(PAGE_PATH, "error", "Failed to bootstrap admin."));
  }
}
