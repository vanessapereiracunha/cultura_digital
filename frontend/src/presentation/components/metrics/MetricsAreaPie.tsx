import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const DEFAULT_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface MetricsAreaPieProps {
  title: string;
  data: Array<{ area?: string; count: number }>;
  colors?: string[];
}

export default function MetricsAreaPie({ title, data, colors = DEFAULT_COLORS }: MetricsAreaPieProps) {
  const total = data.reduce((acc, item) => acc + item.count, 0);
  const RADIAN = Math.PI / 180;

  const formatPercent = (value: number) => `${value.toFixed(1).replace(".", ",")}%`;

  const renderSliceLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    value,
    percent,
  }: {
    cx?: number | string;
    cy?: number | string;
    midAngle?: number;
    innerRadius?: number | string;
    outerRadius?: number | string;
    value?: number;
    percent?: number;
  }) => {
    const currentValue = value ?? 0;
    const currentPercent = percent ?? 0;
    const centerX = Number(cx ?? 0);
    const centerY = Number(cy ?? 0);
    const angle = midAngle ?? 0;
    const inner = Number(innerRadius ?? 0);
    const outer = Number(outerRadius ?? 0);
    if (!currentValue || currentPercent < 0.08 || !outer) return null;

    const radius = inner + (outer - inner) * 0.56;
    const labelX = centerX + radius * Math.cos(-angle * RADIAN);
    const labelY = centerY + radius * Math.sin(-angle * RADIAN);

    return (
      <text
        x={labelX}
        y={labelY}
        fill="#0f172a"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={10}
        fontWeight={700}
      >
        {`${currentValue} (${formatPercent(currentPercent * 100)})`}
      </text>
    );
  };

  const hasData = data.some((item) => item.count > 0);

  return (
    <div className="flex min-h-[300px] flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-gray-900">{title}</h2>

      {!hasData ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
          <p className="text-sm font-medium text-slate-600">Sem dados disponíveis</p>
          <p className="mt-1 text-xs text-slate-500">Os dados por área aparecerão aqui quando houver registros.</p>
        </div>
      ) : (
        <div className="flex-1">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="area"
                isAnimationActive={false}
                cx="50%"
                cy="50%"
                outerRadius={80}
                labelLine={false}
                label={renderSliceLabel}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => {
                  const numericValue = Number(value ?? 0);
                  const percent = total > 0 ? (numericValue / total) * 100 : 0;
                  return [`${numericValue} (${formatPercent(percent)})`, "Quantidade"];
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto pr-1 text-xs text-slate-700">
            {data.map((item, index) => {
              const percent = total > 0 ? (item.count / total) * 100 : 0;
              return (
                <li key={`${item.area ?? "Outro"}-${index}`} className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                    <span className="truncate">{item.area || "Outro"}</span>
                  </span>
                  <span className="shrink-0 font-medium text-slate-900">{`${item.count} (${formatPercent(percent)})`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}