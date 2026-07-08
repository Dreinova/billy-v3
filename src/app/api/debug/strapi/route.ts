import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Dev-only endpoint to diagnose Strapi connectivity and auth
// Remove or protect this endpoint before going to production.
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Only available in development" }, { status: 403 });
  }

  let email: string, password: string;
  try {
    ({ email, password } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const STRAPI_URL = process.env.STRAPI_API_URL ?? "https://billyadmin.oblicua.co/api";
  const endpoint = `${STRAPI_URL}/auth/local`;

  let strapiRes: Response;
  try {
    strapiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: email, password }),
    });
  } catch (e) {
    const err = e as Error & { cause?: Error & { code?: string } };
    return NextResponse.json({
      ok: false,
      step: "fetch",
      error: err.message,
      cause: err.cause?.message ?? null,
      code: err.cause?.code ?? null,
      endpoint,
      nodeVersion: process.version,
    });
  }

  const text = await strapiRes.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = text;
  }

  return NextResponse.json({
    ok: strapiRes.ok,
    status: strapiRes.status,
    endpoint,
    response: parsed,
  });
}
