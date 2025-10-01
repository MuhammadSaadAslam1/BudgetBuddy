import React from "react";
import styles from "./TransactionTable.module.css";

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  date: string;
  category?: string;
}

export default function TransactionTable({
  transactions,
  onDelete,
}: {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Title</th>
          <th>Amount</th>
          <th>Type</th>
          <th>Category</th>
          <th>Date</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t) => (
          <tr key={t.id}>
            <td>{t.title}</td>
            <td className={t.type === "income" ? styles.income : styles.expense}>
              ${t.amount.toFixed(2)}
            </td>
            <td>{t.type}</td>
            <td>{t.category || "-"}</td>
            <td>{new Date(t.date).toLocaleDateString()}</td>
            <td>
              <button className={styles.deleteBtn} onClick={() => onDelete(t.id)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
