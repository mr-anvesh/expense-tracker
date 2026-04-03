"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import SummaryCards from "@/components/Dashboard/SummaryCards";
import CategoryChart from "@/components/Dashboard/CategoryChart";
import TimelineChart from "@/components/Dashboard/TimelineChart";
import TransactionList from "@/components/Transactions/TransactionList";
import TransactionForm from "@/components/Transactions/TransactionForm";
import FilterBar from "@/components/Transactions/FilterBar";
import type {
  DashboardSummary,
  Transaction,
  Category,
  TransactionFilters,
  CreateTransactionInput,
} from "@/types";

type View = "dashboard" | "transactions";

/**
 * Authenticated API helper — attaches Bearer token,
 * redirects to login on 401.
 */
async function apiFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  return fetch(url, { ...options, headers });
}

export default function HomePage() {
  const router = useRouter();

  // Auth state
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [username, setUsername] = useState<string>("");

  // Data state
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // UI state
  const [view, setView] = useState<View>("dashboard");
  const [showForm, setShowForm] = useState<boolean>(false);
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [loadingTx, setLoadingTx] = useState<boolean>(false);

  // ── Auth guard ──
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr) as { username: string };
        setUsername(user.username);
      } catch {
        // ignore parse errors
      }
    }
    setAuthenticated(true);
  }, [router]);

  // ── Handle 401 ──
  const handle401 = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }, [router]);

  // ── Fetch categories (once) ──
  useEffect(() => {
    if (!authenticated) return;
    apiFetch("/api/categories").then(async (res) => {
      if (res.status === 401) { handle401(); return; }
      const json = await res.json();
      setCategories(json.data ?? []);
    });
  }, [authenticated, handle401]);

  // ── Fetch dashboard data ──
  const fetchDashboard = useCallback(async () => {
    const params = new URLSearchParams();
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (filters.type) params.set("type", filters.type);
    if (filters.category) params.set("category", filters.category);

    const res = await apiFetch(`/api/dashboard?${params.toString()}`);
    if (res.status === 401) { handle401(); return; }
    const json = await res.json();
    setDashboard(json.data ?? null);
  }, [filters, handle401]);

  // ── Fetch transactions ──
  const fetchTransactions = useCallback(async () => {
    setLoadingTx(true);
    const params = new URLSearchParams();
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (filters.type) params.set("type", filters.type);
    if (filters.category) params.set("category", filters.category);

    const res = await apiFetch(`/api/transactions?${params.toString()}`);
    if (res.status === 401) { handle401(); return; }
    const json = await res.json();
    setTransactions(json.data ?? []);
    setLoadingTx(false);
  }, [filters, handle401]);

  // ── Refetch when filters or view changes ──
  useEffect(() => {
    if (!authenticated) return;
    fetchDashboard();
    fetchTransactions();
  }, [authenticated, filters, fetchDashboard, fetchTransactions]);

  // ── Add transaction ──
  const handleAddTransaction = async (input: CreateTransactionInput) => {
    const res = await apiFetch("/api/transactions", {
      method: "POST",
      body: JSON.stringify(input),
    });
    if (res.status === 401) { handle401(); return; }
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.error || "Failed to add transaction");
    }
    // Refresh data
    fetchDashboard();
    fetchTransactions();
  };

  // ── Delete transaction ──
  const handleDeleteTransaction = async (id: string) => {
    const res = await apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.status === 401) { handle401(); return; }
    fetchDashboard();
    fetchTransactions();
  };

  // ── Logout ──
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!authenticated) return null;

  return (
    <div className="app-shell">
      {/* ── Minimal Header ── */}
      <header className="app-header-minimal">
        <span className="header-title-minimal">FinanceTracker</span>
        <div className="header-right">
          <span className="user-greeting">Hi {username}</span>
          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="app-main">
        {/* Shared filter bar */}
        <FilterBar
          categories={categories}
          onFilterChange={setFilters}
          currentFilters={filters}
        />

        {view === "dashboard" ? (
          <div className="dashboard-view">
            <SummaryCards data={dashboard} />
            <div className="charts-grid">
              <CategoryChart data={dashboard?.categoryBreakdown ?? []} />
              <TimelineChart data={dashboard?.timeline ?? []} />
            </div>
            <div className="recent-section">
              <h3>Recent Transactions</h3>
              <TransactionList
                transactions={dashboard?.recentTransactions ?? []}
                onDelete={handleDeleteTransaction}
                loading={false}
              />
            </div>
          </div>
        ) : (
          <div className="transactions-view">
            <TransactionList
              transactions={transactions}
              onDelete={handleDeleteTransaction}
              loading={loadingTx}
            />
          </div>
        )}
      </main>

      {/* ── Add Transaction Modal ── */}
      {showForm && (
        <TransactionForm
          categories={categories}
          onSubmit={handleAddTransaction}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* ── Floating Bottom Navbar ── */}
      <div className="bottom-nav-container">
        <nav className="bottom-nav-pill">
          <button
            className={`nav-item ${view === "dashboard" ? "active" : ""}`}
            onClick={() => setView("dashboard")}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            <span className="nav-label">Home</span>
          </button>

          <div className="btn-add-elevated-wrapper">
            <button className="btn-add-elevated" onClick={() => setShowForm(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>

          <button
            className={`nav-item ${view === "transactions" ? "active" : ""}`}
            onClick={() => setView("transactions")}
          >
            <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="nav-label">Ledger</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
