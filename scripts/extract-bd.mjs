// Extracts Bangladesh's boundary (Natural Earth 1:10m via world-atlas, public domain) into a small GeoJSON.
import fs from "node:fs";
import { feature } from "topojson-client";
const topo = JSON.parse(fs.readFileSync("node_modules/world-atlas/countries-10m.json", "utf8"));
const f = feature(topo, topo.objects.countries).features.find((x) => x.properties.name === "Bangladesh");
const round = (c) => (typeof c[0] === "number" ? c.map((n) => Math.round(n * 1e3) / 1e3) : c.map(round));
f.geometry.coordinates = round(f.geometry.coordinates);
fs.writeFileSync("src/data/bangladesh.geo.json", JSON.stringify({ type: "Feature", properties: { name: "Bangladesh", source: "Natural Earth via world-atlas (public domain)" }, geometry: f.geometry }));
console.log("ok", JSON.stringify(f.geometry).length, "bytes", f.geometry.type);
