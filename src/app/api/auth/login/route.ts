import { NextRequest, NextResponse } from "next/server";
import { authenticate, guardAuthRequest, readCredentials } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/auth/login: masuk dengan email dan password. */
export async function POST(request: NextRequest) {
  const blocked = guardAuthRequest(request);
  if (blocked) return blocked;
  const credentials = readCredentials(await request.json().catch(() => null));
  if (!credentials) return NextResponse.json({ error: "Email atau password tidak valid (minimal 8 karakter)." }, { status: 400 });
  return authenticate("/auth/v1/token?grant_type=password", credentials.email, credentials);
}
