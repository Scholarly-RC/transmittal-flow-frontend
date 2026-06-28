"use server";

import { redirect } from "next/navigation";
import { ApiError, createCase, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function withMessage(path: string, key: "error" | "notice", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

async function requireToken() {
  const token = await getAccessToken();
  if (!token) {
    redirect(withMessage("/login", "error", "Session expired. Sign in again."));
  }
  return token;
}

export async function createCaseAction(formData: FormData) {
  const token = await requireToken();
  const currentUser = await getCurrentUser(token);
  if (currentUser.is_superadmin) {
    redirect(
      withMessage(
        "/workflow",
        "error",
        "Super admin cannot perform case operations.",
      ),
    );
  }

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
      redirect(withMessage("/workflow", "error", error.message));
    }
    redirect(withMessage("/workflow", "error", "Unable to create case."));
  }

  redirect(withMessage("/workflow", "notice", "Case created successfully."));
}
