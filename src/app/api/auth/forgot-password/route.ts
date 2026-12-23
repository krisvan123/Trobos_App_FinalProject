import { NextRequest, NextResponse } from "next/server";
import { guardAuthRequest, isEmail } from "@/lib/server/auth";
import { supabaseRequest } from "@/lib/server/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/auth/forgot-password: kirim email pemulihan. */
export async function POST(request: NextRequest) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;
  const input = await request.json().catch(() => null);
  if (!isEmail(input?.email)) return NextResponse.json({ error: "Email tidak valid" }, { status: 400 });
  try {
    const redirect = encodeURIComponent(request.nextUrl.origin + "/reset-password");
    const upstream = await supabaseRequest("/auth/v1/recover?redirect_to=" + redirect, {
      method: "POST", body: JSON.stringify({ email: input.email }),
    });
    if (!upstream.ok) return NextResponse.json({ error: "Penyedia email pemulihan menolak permintaan" }, { status: 502 });
    // Do not reveal whether an account exists.
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Layanan email pemulihan tidak tersedia" }, { status: 502 });
  }
}
