import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatShortDate(dateValue: string) {
  const [year, month, day] = dateValue.split("-");
  if (!year || !month || !day) return dateValue;
  return `${day}/${month}`;
}

interface ManagerTrendChartProps {
  data: Array<{ date: string; plans: number; activities: number; slides: number }>;
  title?: string;
  subtitle?: string;
}

export function ManagerTrendChart({
  data,
  title = "Tendência de Gera��o (Últimos 30 dias)",
  subtitle = "Desempenho de cria��o de conte�dos pedagógicos",
}: ManagerTrendChartProps) {
  const hasSeriesData = data.length > 0;

  return (
    <section className="mb-8">
      <div className="flex min-h-[420px] flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-deep-blue">{title}</h3>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>

        {hasSeriesData ? (
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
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
                  domain={[0, (max: number) => Math.max(1, max)]}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", boxShadow: "0 6px 20px rgba(15,23,42,0.08)" }}
                  labelFormatter={(label) => `Data: ${formatShortDate(String(label))}`}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: 8 }} />
                <Line
                  type="monotone"
                  dataKey="activities"
                  stroke="#10B981"
                  strokeWidth={3}
                  name="Atividades"
                  dot={false}
                  activeDot={{ r: 5, fill: "#10B981", stroke: "#ffffff", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="plans"
                  stroke="#3B82F6"
                  strokeWidth={3}
                  name="Planos de Aula"
                  dot={false}
                  activeDot={{ r: 5, fill: "#3B82F6", stroke: "#ffffff", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="slides"
                  stroke="#F59E0B"
                  strokeWidth={3}
                  name="Slides"
                  dot={false}
                  activeDot={{ r: 5, fill: "#F59E0B", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-[320px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
            <div>
              <p className="text-sm font-medium text-slate-600">Sem dados para tendência</p>
              <p className="mt-1 text-xs text-slate-500">As gera��es por dia aparecerão aqui quando houver registros no per�odo.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
