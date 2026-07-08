import { auth } from "@/auth";
import { updateBillyConfig, getBillyConfig } from "@/lib/billy-sdk";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jwt = (session.user as Record<string, unknown>).jwt as string;

  try {
    const { configId, userId, data } = await req.json();

    if (configId) {
      const updated = await updateBillyConfig(configId, data, jwt);
      return NextResponse.json(updated);
    }

    // Create if no configId
    const res = await fetch("https://billyadmin.oblicua.co/api/billy-configs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt}`,
      },
      body: JSON.stringify({ data: { ...data, user: userId } }),
    });
    const created = await res.json();
    return NextResponse.json(created);
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
