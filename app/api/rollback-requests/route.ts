import { NextResponse } from "next/server";
import { createRollbackRequest } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

type Payload = {
  caseId?: string;
  fromStatus?: string;
  reason?: string;
};

function targetFromStatus(
  fromStatus: string,
): "REGISTERED" | "IN-HOUSE" | null {
  if (fromStatus === "IN-HOUSE") return "REGISTERED";
  if (fromStatus === "DISCHARGED") return "IN-HOUSE";
  return null;
}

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
  const fromStatus = String(payload.fromStatus ?? "").trim();
  const reason =
    String(payload.reason ?? "").trim() ||
    "Requested from Kanban context menu.";

  if (!caseId || !fromStatus) {
    return NextResponse.json(
      { ok: false, message: "Missing caseId or fromStatus." },
      { status: 400 },
    );
  }

  const toMainStatus = targetFromStatus(fromStatus);
  if (!toMainStatus) {
    return NextResponse.json(
      { ok: false, message: "This card is not eligible for rollback request." },
      { status: 422 },
    );
  }

  try {
    await createRollbackRequest(caseId, token, {
      to_main_status: toMainStatus,
      reason,
    });
    return NextResponse.json({
      ok: true,
      message: `Rollback request submitted (${fromStatus} -> ${toMainStatus}). Awaiting management approval.`,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to submit rollback request.";
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}
