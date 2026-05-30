import { NextResponse } from "next/server";
import { createRollbackRequest } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

type Payload = {
  caseId?: string;
  reason?: string;
};

export async function POST(request: Request) {
  const token = await getAccessToken();
  if (!token) {
    return NextResponse.json(
      { ok: false, message: "Session expired. Sign in again." },
      { status: 401 },
    );
  }

  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  const caseId = String(payload.caseId ?? "").trim();
  const reason =
    String(payload.reason ?? "").trim() ||
    "Requested from Kanban context menu.";

  if (!caseId) {
    return NextResponse.json(
      { ok: false, message: "Missing caseId." },
      { status: 400 },
    );
  }

  try {
    const requestPayload = await createRollbackRequest(caseId, token, {
      reason,
    });
    return NextResponse.json({
      ok: true,
      message: `Rollback request submitted (${requestPayload.from_sub_status ?? requestPayload.from_main_status} -> ${requestPayload.to_sub_status ?? requestPayload.to_main_status}). Awaiting management approval.`,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to submit rollback request.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
