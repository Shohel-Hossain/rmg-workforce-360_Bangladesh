"use client";
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useTx } from "@/components/lang-context";
import { ALLOWED_UPLOAD_MIME, MAX_UPLOAD_BYTES } from "@/lib/validation";

/** Resizes in the browser so uploads stay small and the EXIF/location data in phone photos is dropped (canvas re-encode). */
async function toJpeg(file: File, max: number, square: boolean): Promise<{ blob: Blob; url: string }> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const sw = square ? side : bmp.width, sh = square ? side : bmp.height;
  const sx = square ? (bmp.width - side) / 2 : 0, sy = square ? (bmp.height - side) / 2 : 0;
  const k = Math.min(1, max / Math.max(sw, sh));
  const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
  c.getContext("2d")!.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", 0.82));
  return { blob, url: c.toDataURL("image/jpeg", 0.82) };
}

/**
 * kind="photo": square crop, preview only. The picture is kept in this browser (sessionStorage) in demo mode; only a yes/no flag is sent.
 * kind="doc": resized, sent with the form for validation, then discarded by the demo server (production: private bucket).
 */
export function ImagePick({ name, label, kind, error, onPhoto }: { name: string; label: string; kind: "photo" | "doc"; error?: string; onPhoto?: (dataUrl: string | null) => void }) {
  const t = useTx();
  const [preview, setPreview] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const hidden = useRef<HTMLInputElement>(null); const visible = useRef<HTMLInputElement>(null);
  const clear = () => { setPreview(null); setMsg(null); if (hidden.current) hidden.current.value = ""; if (visible.current) visible.current.value = ""; onPhoto?.(null); };
  async function pick(f?: File) {
    if (!f) return clear();
    if (!(ALLOWED_UPLOAD_MIME as readonly string[]).includes(f.type) || f.type === "application/pdf") { setMsg("Choose a JPEG or PNG image"); return; }
    if (f.size > MAX_UPLOAD_BYTES * 3) { setMsg("Image is too large"); return; }
    try {
      const { blob, url } = await toJpeg(f, kind === "photo" ? 320 : 1600, kind === "photo");
      setPreview(url); setMsg(null);
      if (kind === "photo") onPhoto?.(url);
      else if (hidden.current) { const dt = new DataTransfer(); dt.items.add(new File([blob], `${name}.jpg`, { type: "image/jpeg" })); hidden.current.files = dt.files; }
    } catch { setMsg("This image could not be read. Try another file."); }
  }
  return (
    <div className="space-y-1">
      <span className="text-sm font-medium">{t(label)}</span>
      <div className="flex items-center gap-3">
        <div className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border-2 border-dashed ${kind === "photo" ? "h-20 w-20 rounded-full" : "h-20 w-32"}`} style={{ borderColor: "var(--border-strong)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt={`${label} preview`} className="h-full w-full object-cover" /> : <ImagePlus size={22} aria-hidden style={{ color: "var(--muted)" }} />}
        </div>
        <div className="min-w-0 flex-1">
          <input ref={visible} type="file" accept="image/jpeg,image/png" aria-label={label} className="block w-full text-xs" onChange={(e) => pick(e.target.files?.[0])} />
          {kind === "photo" ? <input type="hidden" name="hasPhoto" value={preview ? "1" : ""} /> : <input ref={hidden} type="file" name={name} className="hidden" tabIndex={-1} aria-hidden />}
          {preview && <button type="button" onClick={clear} className="mt-1 inline-flex items-center gap-1 text-xs underline"><X size={12} aria-hidden />{t("Remove")}</button>}
        </div>
      </div>
      {(msg || error) && <p role="alert" className="text-xs text-red-700">{msg ?? error}</p>}
    </div>
  );
}
