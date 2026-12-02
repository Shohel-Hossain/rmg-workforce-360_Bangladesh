import { cn } from "@/lib/utils";

/** Original RMG WORKFORCE 360 mark: a full 360° running-stitch ring with a needle whose thread leaves the ring. Not derived from any organisation's logo. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="RMG WORKFORCE 360 logo" className={className}>
      <rect width="64" height="64" rx="16" fill="#18264A" />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke="#F5F7FA" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="4.1 3.3" />
      <path d="M19.5 45.5 L41.5 20.5" stroke="#F5F7FA" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="42.6" cy="19.2" rx="1.5" ry="3.1" transform="rotate(41 42.6 19.2)" fill="#18264A" stroke="#F5F7FA" strokeWidth="1.6" />
      <path d="M42.4 19.4 C53 23.5 49 40 33 41.5 C25.5 42.2 22.5 47.5 28.5 50.5" fill="none" stroke="#2FD38F" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="30.3" cy="50.9" r="2.1" fill="#C8372D" />
    </svg>
  );
}
export function Logo({ size = 36, className, light = false }: { size?: number; className?: string; light?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      <span className="whitespace-nowrap leading-none">
        <span className={cn("block font-display text-[17px] font-extrabold tracking-tight", light ? "text-white" : "text-dye-800 dark:text-white")}>RMG Workforce</span>
        <span className={cn("mt-0.5 block text-[11px] font-semibold tracking-[0.28em]", light ? "text-emerald-300" : "text-brand-600 dark:text-emerald-300")}>360</span>
      </span>
    </span>
  );
}
/** Running-stitch divider: the same dashed motif as the logo, used as a structural separator. */
export function Stitch({ className }: { className?: string }) {
  return <div aria-hidden className={cn("stitch h-px w-full", className)} />;
}
