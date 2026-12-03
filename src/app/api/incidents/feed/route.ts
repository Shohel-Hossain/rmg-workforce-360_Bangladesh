import { NextResponse } from "next/server";
import { getActor } from "@/lib/session";
import { ds } from "@/lib/store";
import { buildFeed } from "@/lib/feed";
import { rateLimit, clientKey } from "@/lib/ratelimit";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const a = await getActor();
  if (!a) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (!rateLimit(clientKey(req, "feed"), 120)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  return NextResponse.json({ items: buildFeed(a, ds()), at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
