import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { WeatherSnapshot } from "../types";
import { formatHour } from "../utils/formatters";

type HourlyChartPanelProps = {
  data: WeatherSnapshot[];
};

export const HourlyChartPanel = ({ data }: HourlyChartPanelProps) => {
  const chartData = data.slice(0, 24).map((item) => ({
    time: formatHour(item.time),
    temperature: Math.round(item.temperature),
    rainChance: Math.round(item.precipitationProbability),
    uvIndex: Number(item.uvIndex.toFixed(1))
  }));

  return (
    <article className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">24-hour trend</p>
          <h3>Temperature, UV, and rain outlook</h3>
        </div>
      </div>
      <div className="chart-shell">
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff8a3d" stopOpacity={0.9} />
                <stop offset="95%" stopColor="#ff8a3d" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="rainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#55c7ff" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#55c7ff" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="time" tick={{ fill: "#bfd0e5", fontSize: 12 }} />
            <YAxis yAxisId="left" tick={{ fill: "#bfd0e5", fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: "#bfd0e5", fontSize: 12 }} />
            <Tooltip />
            <Area yAxisId="left" type="monotone" dataKey="temperature" stroke="#ff8a3d" fill="url(#tempGradient)" />
            <Area yAxisId="right" type="monotone" dataKey="rainChance" stroke="#55c7ff" fill="url(#rainGradient)" />
            <Area yAxisId="right" type="monotone" dataKey="uvIndex" stroke="#f5d061" fill="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
};
