"use client";
import { useEffect, useState } from "react";
import { Avatar } from "./avatar";
export const photoKey = (id: string) => `rmg-photo:${id}`;
/** Demo mode keeps a real photo only in the browser that added it. Everyone else sees the illustrated placeholder. */
export function WorkerPhoto({ id, gender, size = 40 }: { id: string; gender?: "female" | "male"; size?: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { try { setSrc(sessionStorage.getItem(photoKey(id))); } catch { /* storage blocked */ } }, [id]);
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt="Worker photo (stored in this browser only)" width={size} height={size} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flex: "none" }} />;
  return <Avatar id={id} gender={gender} size={size} />;
}
