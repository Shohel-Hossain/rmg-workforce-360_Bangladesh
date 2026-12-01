import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "RMG WORKFORCE 360", short_name: "RMG 360", description: "Workforce information platform concept for Bangladesh's RMG industry.", start_url: "/", display: "standalone", background_color: "#F5F7FA", theme_color: "#18264A", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png" }] };
}
