import { NextResponse } from "next/server";
import { buildApiUrl } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

export async function GET() {
  const token = await getAccessToken();
  if (!token) return new NextResponse("Unauthorized", { status: 401 });

  const upstream = await fetch(buildApiUrl("/cases/summary"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!upstream.ok)
    return new NextResponse("Failed", { status: upstream.status });
  return NextResponse.json(await upstream.json());
}
