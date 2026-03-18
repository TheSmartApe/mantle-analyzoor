"use client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TvlDataPoint {
  date: number;
  tvl: number;
}

export function TvlChart({ data }: { data: TvlDataPoint[] }) {
  const chartData = data.map((d) => ({
    date: new Date(d.date * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    tvl: d.tvl / 1e6,
  }));

  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="tvlGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#65B3AE" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#65B3AE" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tick={{ fill: "#4A5568", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#4A5568", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `$${v.toFixed(0)}M`}
            width={60}
          />
          <Tooltip
            contentStyle={{
              background: "#12161B",
              border: "1px solid #1E252E",
              borderRadius: "12px",
              color: "#E8EAED",
            }}
            formatter={(value: number) => [`$${value.toFixed(1)}M`, "TVL"]}
          />
          <Area
            type="monotone"
            dataKey="tvl"
            stroke="#65B3AE"
            strokeWidth={2}
            fill="url(#tvlGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
