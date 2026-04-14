import React, { useMemo } from "react";
import SummaryCards from "./SummaryCards";
import { BarChart, DonutChart } from "./Charts";
import { useApp } from "../context/AppContext";
import { formatCurrency, formatDate } from "../utils/helpers";
import { categoryColors } from "../data/mockData";
import "../styles/Transactions.css";

export default function Dashboard() {
  const { state } = useApp();

  const recentTxns = useMemo(() =>
    [...state.transactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6),
    [state.transactions]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ marginBottom: 22 }}>
        <div className="page-title" style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, letterSpacing: "-0.5px" }}>
          Overview
        </div>
        <div className="page-sub" style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
          Your financial snapshot
        </div>
      </div>

      <SummaryCards />

      <div className="charts-grid">
        <BarChart />
        <DonutChart />
      </div>

      {/* Recent Transactions */}
      <div className="table-card">
        <div className="table-header-bar">
          <div style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 600 }}>Recent Transactions</div>
          <button
            className="btn btn-ghost"
            onClick={() => {}}
            style={{ fontSize: 11 }}
          >
            View all →
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentTxns.map(txn => {
                const color = categoryColors[txn.category] || "#888";
                return (
                  <tr key={txn.id}>
                    <td><div className="txn-date">{formatDate(txn.date)}</div></td>
                    <td className="txn-name-cell">{txn.name}</td>
                    <td>
                      <span className="category-tag" style={{ background: color + "22", color }}>
                        {txn.category}
                      </span>
                    </td>
                    <td><span className={`type-badge type-${txn.type}`}>{txn.type}</span></td>
                    <td>
                      <span className={`txn-amount ${txn.type === "income" ? "amount-income" : "amount-expense"}`}>
                        {txn.type === "income" ? "+" : "-"}{formatCurrency(txn.amount)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}