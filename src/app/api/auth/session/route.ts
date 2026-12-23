import { NextRequest, NextResponse } from "next/server";
import { applyRenewal, backendConfigured, identifyRequest } from "@/lib/server/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth/session: status login saat ini. */
export async function GET(request: NextRequest) {
  if (!backendConfigured) return NextResponse.json({ mode: "demo", authenticated: false });
  try {
    const identity = await identifyRequest(request);
    if (!identity) return NextResponse.json({ mode: "server", authenticated: false }, { status: 401 });
    const result = NextResponse.json({
      mode: "server", authenticated: true,
      user: { email: identity.user.email, name: identity.user.user_metadata?.full_name || "Pengguna TROBOS" },
    });
    return applyRenewal(result, identity);
  } catch {
    return NextResponse.json({ error: "Layanan autentikasi tidak tersedia" }, { status: 502 });
  }
}
