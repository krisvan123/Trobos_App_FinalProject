import { NextRequest, NextResponse } from "next/server";
import { guardAuthRequest } from "@/lib/server/auth";
import { supabaseRequest } from "@/lib/server/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/auth/logout: keluar dan hapus cookie sesi. */
export async function POST(request: NextRequest) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;
  const token = request.cookies.get("trobos_access")?.value;
  if (token) await supabaseRequest("/auth/v1/logout", { method: "POST" }, token).catch(() => {});
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("trobos_access");
  response.cookies.delete("trobos_refresh");
  return response;
}
