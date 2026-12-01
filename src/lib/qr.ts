import { createHmac, timingSafeEqual } from "node:crypto";
const secret = () => process.env.QR_SIGNING_SECRET || "demo-only-secret";
export function signWorkerId(id: string) { return `${id}.${createHmac("sha256", secret()).update(id).digest("hex").slice(0, 16)}`; }
export function verifyToken(token: string): string | null {
  const i = token.lastIndexOf("."); if (i < 0) return null;
  const id = token.slice(0, i), sig = token.slice(i + 1);
  const exp = createHmac("sha256", secret()).update(id).digest("hex").slice(0, 16);
  if (sig.length !== exp.length) return null;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(exp)) ? id : null;
}
