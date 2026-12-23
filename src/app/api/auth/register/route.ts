import { NextRequest, NextResponse } from "next/server";
import { authenticate, guardAuthRequest, readCredentials } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/auth/register: buat akun baru. */
export async function POST(request: NextRequest) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;
  const input = await request.json().catch(() => null);
  const credentials = readCredentials(input);
  if (!credentials) return NextResponse.json({ error: "Email atau password tidak valid (minimal 8 karakter)." }, { status: 400 });
  const name = typeof input.name === "string" ? input.name.trim().slice(0, 100) : "";
  if (!name) return NextResponse.json({ error: "Nama lengkap wajib diisi" }, { status: 400 });
  return authenticate("/auth/v1/signup", credentials.email, { ...credentials, data: { full_name: name } });
}
