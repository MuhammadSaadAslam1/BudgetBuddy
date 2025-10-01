import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useRouter } from "next/router";
import TransactionTable from "@/components/TransactionTable";
import TransactionForm from "@/components/TransactionForm";
import styles from "./Dashboard.module.css";

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  date: string;
  category?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [email, setEmail] = useState("");

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const sessionRaw = localStorage.getItem("session");
      if (!sessionRaw) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }
      const { token, email: sessEmail } = JSON.parse(sessionRaw);
      setEmail(sessEmail || "");

      const res = await fetch("/api/transactions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to fetch transactions");
        setTransactions([]);
        setLoading(false);
        return;
      }

      const data = await res.json();
      setTransactions(data || []);
    } catch (err) {
      console.error(err);
      setError("An error occurred while fetching transactions.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Close modal on escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("session");
    router.push("/");
  };

  const handleTransactionAdded = async () => {
    await fetchTransactions();
    setShowModal(false);
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      const sessionRaw = localStorage.getItem("session");
      if (!sessionRaw) return;
      const { token } = JSON.parse(sessionRaw);

      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setTransactions((prev) => prev.filter((t) => t.id !== id));
      } else {
        console.error("Failed to delete transaction");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthlyData = transactions.reduce((acc: Record<number, { month: string; income: number; expense: number }>, t) => {
    const monthIndex = new Date(t.date).getMonth();
    if (!acc[monthIndex]) acc[monthIndex] = { month: months[monthIndex], income: 0, expense: 0 };
    if (t.type === "income") acc[monthIndex].income += t.amount;
    else acc[monthIndex].expense += t.amount;
    return acc;
  }, {});
  const chartData = months.map((m, i) => monthlyData[i] || { month: m, income: 0, expense: 0 });

  const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpenses;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="none">
            <path d="M12 2v20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h1 className={styles.brandText}>Finance Tracker</h1>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.summaryMini}>
            <div className={styles.avatar}>{email ? email.charAt(0).toUpperCase() : "U"}</div>
            <div className={styles.emailText}>{email}</div>
          </div>

          <button className={styles.addButton} onClick={() => setShowModal(true)}>
            + Add Transaction
          </button>

          <button className={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.topCards}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Total Income</div>
            <div className={styles.cardValue}>${totalIncome.toFixed(2)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Total Expenses</div>
            <div className={styles.cardValue}>${totalExpenses.toFixed(2)}</div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Remaining Budget</div>
            <div className={styles.cardValue}>${balance.toFixed(2)}</div>
          </div>
        </section>

        <section className={styles.chartSection}>
          <h2 className={styles.sectionTitle}>Income vs Expenses</h2>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#94a3b8" interval={0} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#22c55e" name="Income" />
                <Bar dataKey="expense" fill="#ef4444" name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={styles.transactionsSection}>
          <h2 className={styles.sectionTitle}>Recent Transactions</h2>
          {loading ? (
            <div className={styles.loading}>Loading...</div>
          ) : error ? (
            <div className={styles.error}>{error}</div>
          ) : (
            <TransactionTable transactions={transactions} onDelete={handleDeleteTransaction} />
          )}
        </section>
      </main>

      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)} role="dialog" aria-modal="true">
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Add Transaction</h3>
              <button className={styles.modalClose} onClick={() => setShowModal(false)}>×</button>
            </div>

            <div className={styles.modalBody}>
              <TransactionForm onTransactionAdded={handleTransactionAdded} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
