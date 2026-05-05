import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const DEFAULT_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

interface MetricsMaterialsPieProps {
  totalPlans: number;
  totalActivities: number;
  totalSlides: number;
  colors?: string[];
}

export default function MetricsMaterialsPie({
  totalPlans,
  totalActivities,
  totalSlides,
  colors = DEFAULT_COLORS,
}: MetricsMaterialsPieProps) {
  const data = [
    { name: "Planos", value: totalPlans },
    { name: "Atividades", value: totalActivities },
    { name: "Slides", value: totalSlides },
  ];
  const total = data.reduce((acc, item) => acc + item.value, 0);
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

  const hasData = data.some((item) => item.value > 0);

  return (
    <div className="flex min-h-[300px] flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-xl font-semibold text-gray-900">Distribuição por Tipo de Conteúdo</h2>

      {!hasData ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
          <p className="text-sm font-medium text-slate-600">Sem dados para exibir distribuição</p>
          <p className="mt-1 text-xs text-slate-500">Gere conteúdos no período para visualizar o gráfico.</p>
        </div>
      ) : (
        <div className="flex-1">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data} isAnimationActive={false} cx="50%" cy="50%" outerRadius={80} dataKey="value" labelLine={false} label={renderSliceLabel}>
                <Cell fill={colors[0]} />
                <Cell fill={colors[1]} />
                <Cell fill={colors[2]} />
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

          <ul className="mt-2 space-y-1 text-xs text-slate-700">
            {data.map((item, index) => {
              const percent = total > 0 ? (item.value / total) * 100 : 0;
              return (
                <li key={item.name} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                    <span>{item.name}</span>
                  </span>
                  <span className="font-medium text-slate-900">{`${item.value} (${formatPercent(percent)})`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
