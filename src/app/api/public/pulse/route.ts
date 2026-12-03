import { NextResponse } from "next/server";
import { ds } from "@/lib/store";
import { publicPulse } from "@/lib/feed";
import { rateLimit, clientKey } from "@/lib/ratelimit";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  if (!rateLimit(clientKey(req, "pulse"), 120)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  return NextResponse.json(publicPulse(ds()), { headers: { "Cache-Control": "no-store" } });
}
