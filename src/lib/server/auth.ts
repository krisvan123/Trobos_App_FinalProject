import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { backendConfigured, sameOrigin, supabaseRequest, writeAuthCookies } from "@/lib/server/supabase";

export const isEmail = (value: unknown): value is string =>
  typeof value === "string" && /^\S+@\S+\.\S+$/.test(value);

export const isPassword = (value: unknown): value is string =>
  typeof value === "string" && value.length >= 8 && value.length <= 128;

/** Pemeriksaan yang sama untuk semua endpoint POST /api/auth/*. */
export function guardAuthRequest(request: NextRequest): NextResponse | null {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  if (!backendConfigured) {
    return NextResponse.json({ error: "Backend belum dikonfigurasi. Gunakan demo tanpa akun nyata." }, { status: 503 });
  }
  return null;
}

export function readCredentials(input: { email?: unknown; password?: unknown } | null) {
  if (!input || !isEmail(input.email) || !isPassword(input.password)) return null;
  return { email: input.email, password: input.password };
}

/** Dipakai login dan register: kirim ke Supabase lalu simpan cookie sesi. */
export async function authenticate(path: string, email: string, payload: object): Promise<NextResponse> {
  try {
    const upstream = await supabaseRequest(path, { method: "POST", body: JSON.stringify(payload) });
    const body = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return NextResponse.json({ error: body.msg || body.error_description || body.message || "Autentikasi gagal" }, { status: 401 });
    }
    const authenticated = Boolean(body.access_token && body.refresh_token);
    const response = NextResponse.json({ authenticated, email, pendingVerification: !authenticated });
    if (authenticated) writeAuthCookies(response, body);
    return response;
  } catch {
    return NextResponse.json({ error: "Gagal terhubung ke penyedia autentikasi" }, { status: 502 });
  }
}
