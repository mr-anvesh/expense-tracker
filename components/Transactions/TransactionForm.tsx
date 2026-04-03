"use client";

import { useState, useEffect } from "react";
import type { Category } from "@/types";

interface TransactionFormProps {
  categories: Category[];
  onSubmit: (data: {
    amount: number;
    type: "income" | "expense";
    category_id: string;
    date: string;
    note?: string;
  }) => Promise<void>;
  onClose: () => void;
}

export default function TransactionForm({
  categories,
  onSubmit,
  onClose,
}: TransactionFormProps) {
  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [date, setDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [note, setNote] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // Filter categories by selected type
  const filteredCategories = categories.filter((c) => c.type === type);

  // Reset category when type changes
  useEffect(() => {
    setCategoryId("");
  }, [type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid positive amount");
      return;
    }
    if (!categoryId) {
      setError("Please select a category");
      return;
    }
    if (!date) {
      setError("Please select a date");
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        amount: numAmount,
        type,
        category_id: categoryId,
        date,
        note: note.trim() || undefined,
      });
      onClose();
    } catch {
      setError("Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Transaction</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          {/* Type Toggle */}
          <div className="type-toggle">
            <button
              type="button"
              className={`toggle-btn ${type === "expense" ? "active expense" : ""}`}
              onClick={() => setType("expense")}
            >
              Expense
            </button>
            <button
              type="button"
              className={`toggle-btn ${type === "income" ? "active income" : ""}`}
              onClick={() => setType("income")}
            >
              Income
            </button>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label htmlFor="tx-amount">Amount ($)</label>
            <input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="amount-input"
            />
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select a category</option>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          {/* Note */}
          <div className="form-group">
            <label htmlFor="tx-note">Note (optional)</label>
            <input
              id="tx-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note..."
            />
          </div>

          <button type="submit" className={`btn-primary ${type}`} disabled={loading}>
            {loading ? (
              <span className="btn-loading">
                <span className="spinner" /> Adding...
              </span>
            ) : (
              `Add ${type === "income" ? "Income" : "Expense"}`
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
