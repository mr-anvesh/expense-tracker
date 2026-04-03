"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { DashboardSummary, Category, TransactionFilters } from "@/types";
import FilterBar from "@/components/Transactions/FilterBar";

interface HeroSectionProps {
  data: DashboardSummary | null;
  categories: Category[];
  filters: TransactionFilters;
  onFilterChange: (filters: TransactionFilters) => void;
}

const COLORS = [
  "#ec4899", // dynamic pink/magenta (like the image)
  "#f97316", // orange
  "#f59e0b", // yellow/amber
  "#14b8a6", // teal
  "#84cc16", // lime green
  "#3b82f6", // blue
  "#ef4444", // red
  "#8b5cf6", // violet
];

interface TooltipPayloadItem {
  name: string;
  value: number;
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: any[];
}) => {
  if (active && payload && payload.length) {
    const item = payload[0] as TooltipPayloadItem;
    return (
      <div className="chart-tooltip">
        <p className="tooltip-label">{item.name}</p>
        <p className="tooltip-value">
          ${item.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </p>
      </div>
    );
  }
  return null;
};

export default function HeroSection({
  data,
  categories,
  filters,
  onFilterChange,
}: HeroSectionProps) {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const totalIncome = data?.totalIncome ?? 0;
  const totalExpenses = data?.totalExpenses ?? 0;
  const netBalance = data?.netBalance ?? 0;

  const chartDataRaw = data?.categoryBreakdown ?? [];
  const total = chartDataRaw.reduce((sum, d) => sum + d.total, 0);
  const chartData = chartDataRaw.map((d) => ({
    name: d.categoryName,
    value: d.total,
  }));

  return (
    <div className="hero-section">
      <div className="hero-top-bar">
        <div className="hero-filter-wrapper">
          <FilterBar
            categories={categories}
            onFilterChange={onFilterChange}
            currentFilters={filters}
          />
        </div>
      </div>

      <div className="hero-content">
        <div className="hero-chart-wrapper">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={100}
                  outerRadius={140}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="hero-chart-empty">
              <div className="empty-donut" />
            </div>
          )}
        </div>

        <div className="hero-balance-section">
          <h2 className="hero-balance-label">AVAILABLE BALANCE</h2>
          <div className="hero-balance-value">{formatCurrency(netBalance)}</div>
        </div>

        <div className="hero-metrics-row">
          <div className="hero-metric">
            <span className="hero-metric-label">Total Income</span>
            <span className="hero-metric-value income">
              {formatCurrency(totalIncome)}
            </span>
          </div>
          <div className="hero-metric">
            <span className="hero-metric-label">Total Expenses</span>
            <span className="hero-metric-value expense">
              {formatCurrency(totalExpenses)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
