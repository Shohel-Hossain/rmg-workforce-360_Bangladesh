import { ImageResponse } from "next/og";
export const alt = "RMG WORKFORCE 360";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Og() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#18264A", color: "#F5F7FA" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="120" height="120" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#243865" /><circle cx="32" cy="32" r="21.5" fill="none" stroke="#F5F7FA" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="4.1 3.3" /><path d="M19.5 45.5 L41.5 20.5" stroke="#F5F7FA" strokeWidth="2.4" strokeLinecap="round" /><path d="M42.4 19.4 C53 23.5 49 40 33 41.5 C25.5 42.2 22.5 47.5 28.5 50.5" fill="none" stroke="#2FD38F" strokeWidth="2.8" strokeLinecap="round" /><circle cx="30.3" cy="50.9" r="2.1" fill="#E0463B" /></svg>
          <div style={{ fontSize: 76, fontWeight: 800 }}>RMG WORKFORCE 360</div>
        </div>
        <div style={{ marginTop: 40, fontSize: 38, color: "#BFD0F2" }}>One Industry. One Workforce. One Trusted Information System.</div>
        <div style={{ marginTop: 28, fontSize: 26, color: "#F2C14E" }}>Proposed platform concept — demo data is fictional</div>
      </div>
    ),
    size,
  );
}
