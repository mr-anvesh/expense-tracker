"use client";

import { useState } from "react";
import type { Category, TransactionFilters } from "@/types";

interface FilterBarProps {
  categories: Category[];
  onFilterChange: (filters: TransactionFilters) => void;
  currentFilters: TransactionFilters;
}

export default function FilterBar({
  categories,
  onFilterChange,
  currentFilters,
}: FilterBarProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const handleTypeChange = (type: string) => {
    const newType = type === "" ? undefined : (type as "income" | "expense");
    onFilterChange({ ...currentFilters, type: newType });
  };

  const handleCategoryChange = (category: string) => {
    onFilterChange({
      ...currentFilters,
      category: category === "" ? undefined : category,
    });
  };

  const handleDateChange = (field: "from" | "to", value: string) => {
    onFilterChange({
      ...currentFilters,
      [field]: value === "" ? undefined : value,
    });
  };

  const [activePreset, setActivePreset] = useState<string>("");

  const handlePreset = (preset: string) => {
    setActivePreset(preset);
    const now = new Date();
    const to = now.toISOString().split("T")[0];
    let from: string;

    switch (preset) {
      case "7d":
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        break;
      case "30d":
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        break;
      case "90d":
        from = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        break;
      default:
        onFilterChange({ ...currentFilters, from: undefined, to: undefined });
        return;
    }

    onFilterChange({ ...currentFilters, from, to });
  };

  const clearFilters = () => {
    onFilterChange({});
  };

  const hasActiveFilters = Boolean(
    currentFilters.type ||
      currentFilters.category ||
      currentFilters.from ||
      currentFilters.to
  );

  return (
    <div className="filter-bar">
      <div className="filter-header">
        <button
          className="filter-toggle"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filters
          {hasActiveFilters && <span className="filter-badge" />}
        </button>

        {hasActiveFilters && (
          <button className="clear-filters" onClick={clearFilters}>
            Clear all
          </button>
        )}
      </div>

      {isExpanded && (
        <div className="filter-body">
          {/* Date presets */}
          <div className="filter-group">
            <label>Quick Range</label>
            <div className="preset-buttons">
              <button className={`preset-btn ${activePreset === "7d" ? "active" : ""}`} onClick={() => handlePreset("7d")}>
                Last 7 days
              </button>
              <button className={`preset-btn ${activePreset === "30d" ? "active" : ""}`} onClick={() => handlePreset("30d")}>
                Last 30 days
              </button>
              <button className={`preset-btn ${activePreset === "90d" ? "active" : ""}`} onClick={() => handlePreset("90d")}>
                Last 90 days
              </button>
              <button className={`preset-btn ${activePreset === "all" ? "active" : ""}`} onClick={() => handlePreset("all")}>
                All time
              </button>
            </div>
          </div>

          {/* Custom date range */}
          <div className="filter-row">
            <div className="filter-group">
              <label htmlFor="filter-from">From</label>
              <input
                id="filter-from"
                type="date"
                value={currentFilters.from ?? ""}
                onChange={(e) => handleDateChange("from", e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="filter-to">To</label>
              <input
                id="filter-to"
                type="date"
                value={currentFilters.to ?? ""}
                onChange={(e) => handleDateChange("to", e.target.value)}
              />
            </div>
          </div>

          {/* Type filter */}
          <div className="filter-group">
            <label htmlFor="filter-type">Type</label>
            <select
              id="filter-type"
              value={currentFilters.type ?? ""}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="">All types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="filter-group">
            <label htmlFor="filter-category">Category</label>
            <select
              id="filter-category"
              value={currentFilters.category ?? ""}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.type})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
