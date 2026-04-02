"use client";

import type { Transaction } from "@/types";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  loading: boolean;
}

/**
 * Map category names to icon SVGs for visual distinction.
 */
function getCategoryIcon(categoryName: string): string {
  const icons: Record<string, string> = {
    "Technical Infrastructure": "🖥️",
    "APIs & Third-Party Services": "🔌",
    "Marketing & Advertising": "📢",
    "Salaries & Payroll": "💼",
    "Legal & Compliance": "⚖️",
    "Office & Operations": "🏢",
    "Miscellaneous": "📦",
    "Revenue": "💰",
    "Investment / Funding": "📈",
    "Grants": "🏛️",
  };
  return icons[categoryName] || "📋";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export default function TransactionList({
  transactions,
  onDelete,
  loading,
}: TransactionListProps) {
  if (loading) {
    return (
      <div className="transaction-list">
        <div className="list-loading">
          <span className="spinner" />
          <p>Loading transactions...</p>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="transaction-list">
        <div className="list-empty">
          <span className="empty-icon">📊</span>
          <p>No transactions found</p>
          <p className="empty-sub">Add your first transaction to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      {transactions.map((tx, index) => (
        <div
          key={tx.id}
          className={`transaction-item ${tx.type}`}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="tx-icon">
            {getCategoryIcon(tx.categoryName ?? "")}
          </div>
          <div className="tx-details">
            <span className="tx-category">{tx.categoryName ?? "Unknown"}</span>
            <span className="tx-date">{formatDate(tx.date)}</span>
            {tx.note && <span className="tx-note">{tx.note}</span>}
          </div>
          <div className="tx-amount-section">
            <span className={`tx-amount ${tx.type}`}>
              {tx.type === "income" ? "+" : "−"}{formatAmount(tx.amount)}
            </span>
            <button
              className="tx-delete"
              onClick={() => onDelete(tx.id)}
              title="Delete transaction"
              aria-label={`Delete transaction ${tx.categoryName}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
