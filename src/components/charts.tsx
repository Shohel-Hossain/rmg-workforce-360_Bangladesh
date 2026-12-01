"use client";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const C = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];
const axis = { fontSize: 12, fill: "var(--muted)" } as const;
const tip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--text)" } };

export function TrendChart({ data, keys, label }: { data: Record<string, string | number>[]; keys: { key: string; name: string }[]; label: string }) {
  return (
    <figure aria-label={label} className="m-0">
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <CartesianGrid stroke="var(--grid)" vertical={false} />
          <XAxis dataKey="month" tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip {...tip} />
          {keys.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
          {keys.map((k, i) => <Line key={k.key} type="monotone" dataKey={k.key} name={k.name} stroke={C[i % 3]} strokeWidth={2} dot={false} isAnimationActive={false} activeDot={{ r: 5, stroke: "var(--surface)", strokeWidth: 2 }} />)}
        </LineChart>
      </ResponsiveContainer>
    </figure>
  );
}
export function BarList({ data, label, layout = "vertical" }: { data: { name: string; value: number }[]; label: string; layout?: "vertical" | "horizontal" }) {
  const h = layout === "vertical" ? Math.max(180, data.length * 28 + 20) : 260;
  return (
    <figure aria-label={label} className="m-0">
      <ResponsiveContainer width="100%" height={h}>
        <BarChart data={data} layout={layout === "vertical" ? "vertical" : "horizontal"} margin={{ left: 10, right: 16, top: 4 }}>
          <CartesianGrid stroke="var(--grid)" horizontal={layout !== "vertical"} vertical={layout === "vertical"} />
          {layout === "vertical" ? (<><XAxis type="number" tick={axis} axisLine={false} tickLine={false} allowDecimals={false} /><YAxis type="category" dataKey="name" width={130} tick={axis} axisLine={false} tickLine={false} /></>) : (<><XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} /><YAxis tick={axis} axisLine={false} tickLine={false} allowDecimals={false} /></>)}
          <Tooltip {...tip} cursor={{ fill: "var(--grid)" }} />
          <Bar isAnimationActive={false} dataKey="value" name="Workers" fill="var(--series-1)" radius={layout === "vertical" ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
      <details className="mt-1 text-xs" style={{ color: "var(--muted)" }}><summary className="cursor-pointer">View as table</summary>
        <table className="tbl"><tbody>{data.map((d) => <tr key={d.name}><td>{d.name}</td><td className="text-right tabular-nums">{d.value}</td></tr>)}</tbody></table></details>
    </figure>
  );
}
