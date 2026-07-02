import { type NextRequest, NextResponse } from "next/server";
import { buildApiUrl } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = await getAccessToken();
  if (!token) return new NextResponse("Unauthorized", { status: 401 });

  const upstream = await fetch(buildApiUrl(`/documents/${id}/download`), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!upstream.ok)
    return new NextResponse("Not found", { status: upstream.status });

  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type":
        upstream.headers.get("Content-Type") ?? "application/octet-stream",
      "Content-Disposition":
        upstream.headers.get("Content-Disposition") ?? "attachment",
    },
  });
}
