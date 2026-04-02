"use client";

import type { DashboardSummary } from "@/types";

interface SummaryCardsProps {
  data: DashboardSummary | null;
}

export default function SummaryCards({ data }: SummaryCardsProps) {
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

  return (
    <div className="summary-cards">
      <div className="summary-card card-income">
        <div className="card-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-label">Total Income</span>
          <span className="card-value">{formatCurrency(totalIncome)}</span>
        </div>
      </div>

      <div className="summary-card card-expense">
        <div className="card-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
            <polyline points="17 18 23 18 23 12" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-label">Total Expenses</span>
          <span className="card-value">{formatCurrency(totalExpenses)}</span>
        </div>
      </div>

      <div className={`summary-card card-balance ${netBalance >= 0 ? "positive" : "negative"}`}>
        <div className="card-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </div>
        <div className="card-content">
          <span className="card-label">Net Balance</span>
          <span className="card-value">{formatCurrency(netBalance)}</span>
        </div>
      </div>
    </div>
  );
}
