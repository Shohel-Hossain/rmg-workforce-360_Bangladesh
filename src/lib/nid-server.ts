import { createHash } from "node:crypto";
import { cleanNid } from "./nid";
/** Salted SHA-256 so duplicate NIDs can be detected without keeping the number. In production set NID_HASH_SALT (and prefer an HMAC key held in a secret manager). */
export function hashNid(raw: string): string {
  return createHash("sha256").update(`${process.env.NID_HASH_SALT ?? "demo-only-salt"}:${cleanNid(raw)}`).digest("hex");
}
