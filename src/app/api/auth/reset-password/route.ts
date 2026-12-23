import { NextRequest, NextResponse } from "next/server";
import { guardAuthRequest, isPassword } from "@/lib/server/auth";
import { supabaseRequest } from "@/lib/server/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/auth/reset-password: simpan password baru dari tautan email. */
export async function POST(request: NextRequest) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;
  const input = await request.json().catch(() => null);
  if (typeof input?.accessToken !== "string" || input.accessToken.length < 30 || !isPassword(input.password)) {
    return NextResponse.json({ error: "Tautan tidak valid atau password kurang dari 8 karakter" }, { status: 400 });
  }
  try {
    const verify = await supabaseRequest("/auth/v1/user", {}, input.accessToken);
    if (!verify.ok) return NextResponse.json({ error: "Tautan pemulihan kedaluwarsa" }, { status: 401 });
    const update = await supabaseRequest("/auth/v1/user", {
      method: "PUT", body: JSON.stringify({ password: input.password }),
    }, input.accessToken);
    if (!update.ok) return NextResponse.json({ error: "Gagal mengubah password" }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Layanan pemulihan tidak tersedia" }, { status: 502 });
  }
}
