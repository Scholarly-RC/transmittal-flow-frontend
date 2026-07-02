"use server";

import { redirect } from "next/navigation";
import { buildApiUrl, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

async function requireToken() {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login?error=Session+expired.+Sign+in+again.");
  }
  return token;
}

async function requireNonSuperadmin(path: string) {
  const token = await requireToken();
  const currentUser = await getCurrentUser(token);
  if (currentUser.is_superadmin) {
    redirect(
      `${path}?error=${encodeURIComponent("Super admin cannot perform case operations.")}`,
    );
  }
  return token;
}

export async function uploadDocumentAction(
  formData: FormData,
): Promise<{ id: string; original_filename: string }> {
  const token = await requireNonSuperadmin("/admin/organizations");
  const file = formData.get("file") as File | null;
  const caseId = formData.get("case_id") as string;
  const documentType =
    (formData.get("document_type") as string) || "PROOF_OF_TRANSMITTAL";

  if (!file || file.size === 0) throw new Error("No file selected.");

  const backendForm = new FormData();
  backendForm.append("file", file);
  backendForm.append("document_type", documentType);

  const response = await fetch(buildApiUrl(`/cases/${caseId}/documents`), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: backendForm,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      (err as { detail?: string }).detail ??
        `Upload failed: ${response.status}`,
    );
  }

  return response.json() as Promise<{ id: string; original_filename: string }>;
}
