import type { CSSProperties } from "react";

/**
 * Illustrated placeholder portrait, generated in code from the worker ID.
 * It is NOT a photograph and does not depict any real person. Real photos need
 * worker consent, private storage and a review step (see docs/PRODUCTION_READINESS.md).
 */
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const pick = <T,>(a: readonly T[], n: number) => a[n % a.length];

const SKIN = ["#F1C9A5", "#E0AC84", "#C68B63", "#A96E4A", "#8A5A3C"] as const;
const HAIR = ["#1B1512", "#2B1D17", "#3A2A20", "#51382A"] as const;
const BG = ["#DCE6F7", "#E3F3EC", "#FBEBD3", "#F4E1E6", "#E6E3F6", "#DFF0F2"] as const;
const SHIRT = ["#2E4C8F", "#0B7F56", "#C8372D", "#7A5CC2", "#D18A12", "#1F6F8B"] as const;
const SCARF = ["#F3EFE6", "#E8A9B8", "#9CC3A8", "#A9B8E6", "#222B4A"] as const;

export function Avatar({ id, gender = "female", size = 40, className, style, label }: {
  id: string; gender?: "female" | "male" | undefined; size?: number; className?: string; style?: CSSProperties; label?: string;
}) {
  const h = hash(id);
  const skin = pick(SKIN, h >>> 3), hair = pick(HAIR, h >>> 6), bg = pick(BG, h >>> 9), shirt = pick(SHIRT, h >>> 12), scarf = pick(SCARF, h >>> 15);
  const female = gender !== "male";
  // female: scarf / long hair / bun · male: short hair / cap / bald-ish
  const style_ = female ? (["scarf", "long", "bun", "scarf"] as const)[(h >>> 18) % 4] : (["short", "cap", "short", "side"] as const)[(h >>> 18) % 4];
  const cx = 32;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label ?? "Illustrated placeholder portrait"} className={className} style={{ borderRadius: "50%", flex: "none", ...style }}>
      <rect width="64" height="64" fill={bg} />
      {/* shoulders / uniform */}
      <path d="M6 64c1-13 11-19 26-19s25 6 26 19z" fill={shirt} />
      <path d="M26 45l6 7 6-7" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinejoin="round" />
      {/* neck */}
      <rect x="27.5" y="38" width="9" height="9" rx="3" fill={skin} />
      {style_ === "long" && <path d="M16 30c0-12 7-18 16-18s16 6 16 18v16c-4 2-7-3-7-9V28H23v9c0 6-3 11-7 9z" fill={hair} />}
      {style_ === "scarf" && <path d="M14 34c0-14 8-22 18-22s18 8 18 22c0 9-4 15-9 18-3 2-6-3-9-3s-6 5-9 3c-5-3-9-9-9-18z" fill={scarf} />}
      {/* face */}
      <ellipse cx={cx} cy="29" rx="10.5" ry="12.5" fill={skin} />
      {style_ === "scarf" && <path d="M21.5 27c1-7 5-10 10.5-10s9.500 3 10.500 10c-3-3-6.500-4.500-10.500-4.500S24.500 24 21.500 27z" fill={scarf} />}
      {style_ === "long" && <path d="M21.500 26c1-7 5-9.500 10.500-9.500S41.500 19 42.500 26c-3-2.500-6.500-4-10.500-4s-7.500 1.500-10.500 4z" fill={hair} />}
      {style_ === "bun" && (<><circle cx={cx} cy="14" r="5" fill={hair} /><path d="M21.500 26c1-7.500 5-10 10.500-10s9.500 2.500 10.500 10c-3-3-6.500-4-10.500-4s-7.500 1-10.500 4z" fill={hair} /></>)}
      {style_ === "short" && <path d="M21.500 26c.5-8 5-11 10.500-11s10 3 10.500 11c-2-2.500-5-4.500-10.500-4.500S23.500 23.500 21.500 26z" fill={hair} />}
      {style_ === "side" && <path d="M21.500 27c0-9 5-12 11-12 6 0 9.500 3.500 9.500 9-4-1-9-3-13-6-1.500 4-4 7-7.500 9z" fill={hair} />}
      {style_ === "cap" && (<><path d="M21 25c0-8 4.500-11 11-11s11 3 11 11z" fill={shirt} /><path d="M21 25h24c2 0 3 1 3 2h-27z" fill={shirt} opacity=".85" /></>)}
      {/* eyes + mouth */}
      <circle cx="28" cy="30" r="1.1" fill="#1B1512" /><circle cx="36" cy="30" r="1.1" fill="#1B1512" />
      <path d="M28.500 35c2 1.800 5 1.800 7 0" fill="none" stroke="#7A3B2E" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
