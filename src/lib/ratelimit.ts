/** Simple fixed-window limiter (per server instance). For multi-instance production, back with Redis/Upstash. */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max = 20, windowMs = 60_000): boolean {
  const now = Date.now(); const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n++; return h.n <= max;
}
export function clientKey(req: Request, scope: string) { return `${scope}:${req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"}`; }
