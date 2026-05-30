"use server";

import { redirect } from "next/navigation";
import {
  ApiError,
  approveRollbackRequest,
  rejectRollbackRequest,
} from "@/lib/api";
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

export async function approveRollbackRequestAction(formData: FormData) {
  const token = await requireToken();
  const requestId = String(formData.get("request_id") ?? "").trim();
  if (!requestId)
    redirect(withMessage("/requests", "error", "Missing request id."));

  try {
    await approveRollbackRequest(requestId, token, {
      decision_notes:
        String(formData.get("decision_notes") ?? "").trim() || undefined,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirect(withMessage("/requests", "error", error.message));
    }
    redirect(
      withMessage("/requests", "error", "Unable to approve rollback request."),
    );
  }

  redirect(withMessage("/requests", "notice", "Rollback request approved."));
}

export async function rejectRollbackRequestAction(formData: FormData) {
  const token = await requireToken();
  const requestId = String(formData.get("request_id") ?? "").trim();
  if (!requestId)
    redirect(withMessage("/requests", "error", "Missing request id."));

  try {
    await rejectRollbackRequest(requestId, token, {
      decision_notes:
        String(formData.get("decision_notes") ?? "").trim() || undefined,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      redirect(withMessage("/requests", "error", error.message));
    }
    redirect(
      withMessage("/requests", "error", "Unable to reject rollback request."),
    );
  }

  redirect(withMessage("/requests", "notice", "Rollback request rejected."));
}
