import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

function formatShortDate(dateValue: string) {
  const [year, month, day] = dateValue.split("-");
  if (!year || !month || !day) return dateValue;
  return `${day}/${month}`;
}

interface MetricsTrendChartProps {
  data: Array<{ date: string; plans: number; activities: number; slides: number }>;
  title?: string;
  subtitle?: string;
}

export default function MetricsTrendChart({
  data,
  title = "Tendência de Geração (Últimos 30 dias)",
  subtitle = "Acompanhamento diário das gerações de conteúdos pedagógicos.",
}: MetricsTrendChartProps) {
  return (
    <div className="flex min-h-[420px] flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-1 text-xl font-semibold text-gray-900">{title}</h2>
      <p className="mb-4 text-sm text-slate-500">{subtitle}</p>

      <div className="flex-1">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 10, right: 18, left: 2, bottom: 10 }}>
            <CartesianGrid vertical={false} stroke="#E2E8F0" strokeDasharray="4 4" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 12, fill: "#64748B" }}
              tickFormatter={formatShortDate}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tickMargin={10}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={28}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 6px 20px rgba(15,23,42,0.08)" }}
              labelFormatter={(label) => `Data: ${formatShortDate(String(label))}`}
            />
            <Legend iconType="circle" wrapperStyle={{ paddingTop: 8 }} />
            <Line
              type="monotone"
              dataKey="plans"
              stroke="#3B82F6"
              strokeWidth={3}
              name="Planos de Aula"
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 5, fill: "#3B82F6", stroke: "#ffffff", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="activities"
              stroke="#10B981"
              strokeWidth={3}
              name="Atividades"
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 5, fill: "#10B981", stroke: "#ffffff", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="slides"
              stroke="#F59E0B"
              strokeWidth={3}
              name="Slides"
              dot={false}
              isAnimationActive={false}
              activeDot={{ r: 5, fill: "#F59E0B", stroke: "#ffffff", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}