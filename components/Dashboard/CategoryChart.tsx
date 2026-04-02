"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { CategoryBreakdown } from "@/types";

interface CategoryChartProps {
  data: CategoryBreakdown[];
}

// Curated color palette for the donut chart
const COLORS = [
  "#10b981", // emerald
  "#f59e0b", // amber
  "#6366f1", // indigo
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#14b8a6", // teal
  "#f97316", // orange
  "#06b6d4", // cyan
  "#84cc16", // lime
];

interface TooltipPayloadItem {
  name: string;
  value: number;
  payload: { name: string; value: number; percentage: string };
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{item.name}</p>
        <p className="tooltip-value">
          ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </p>
        <p className="tooltip-pct">{item.payload.percentage}</p>
      </div>
    );
  }
  return null;
};

export default function CategoryChart({ data }: CategoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-container">
        <h3>Spending by Category</h3>
        <div className="chart-empty">
          <p>No transaction data yet</p>
        </div>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.total, 0);
  const chartData = data.map((d) => ({
    name: d.categoryName,
    value: d.total,
    percentage: total > 0 ? ((d.total / total) * 100).toFixed(1) + "%" : "0%",
  }));

  return (
    <div className="chart-container">
      <h3>Spending by Category</h3>
      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={110}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
              animationDuration={800}
              animationBegin={100}
            >
              {chartData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  className="pie-cell"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              layout="horizontal"
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: "12px", color: "#94a3b8" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
