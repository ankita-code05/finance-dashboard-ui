import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { getMonthlyData, getCategoryBreakdown } from "../data/mockData";
import { formatCurrency } from "../utils/helpers";
import "../styles/Insights.css";

export default function Insights() {
  const { state } = useApp();

  const monthly = useMemo(() => getMonthlyData(state.transactions), [state.transactions]);
  const catBreakdown = useMemo(() => getCategoryBreakdown(state.transactions), [state.transactions]);

  const lastMonth = monthly[monthly.length - 1];
  const prevMonth = monthly[monthly.length - 2];

  const totalSpent = catBreakdown.reduce((s, c) => s + c.value, 0);
  const topCat = catBreakdown[0];

  const avgMonthlyIncome = monthly.length > 0
    ? Math.round(monthly.reduce((s, m) => s + m.income, 0) / monthly.length) : 0;
  const avgMonthlyExpense = monthly.length > 0
    ? Math.round(monthly.reduce((s, m) => s + m.expenses, 0) / monthly.length) : 0;

  const lastNetVsPrev = prevMonth ? lastMonth?.net - prevMonth?.net : 0;

  const savingsRate = lastMonth && lastMonth.income > 0
    ? Math.round((lastMonth.net / lastMonth.income) * 100) : 0;

  const maxMonthlyVal = Math.max(...monthly.flatMap(m => [m.income, m.expenses]), 1);

  const insightCards = [
    {
      eyebrow: "Top Spending Category",
      value: topCat?.name || "—",
      label: topCat ? `${formatCurrency(topCat.value)} · ${Math.round((topCat.value / totalSpent) * 100)}% of all spend` : "No data",
      highlight: true,
    },
    {
      eyebrow: "Monthly Avg Income",
      value: formatCurrency(avgMonthlyIncome),
      label: "Average across all months",
    },
    {
      eyebrow: "Monthly Avg Spend",
      value: formatCurrency(avgMonthlyExpense),
      label: "Average across all months",
    },
    {
      eyebrow: "This Month's Savings Rate",
      value: `${savingsRate}%`,
      label: savingsRate >= 20 ? "✓ On track" : savingsRate > 0 ? "↗ Below target (20%)" : "↘ Negative",
    },
    {
      eyebrow: "Net Change vs Last Month",
      value: `${lastNetVsPrev >= 0 ? "+" : ""}${formatCurrency(lastNetVsPrev)}`,
      label: lastNetVsPrev >= 0 ? "Improved from last month" : "Declined from last month",
    },
    {
      eyebrow: "Total Transactions",
      value: state.transactions.length,
      label: `Across ${monthly.length} months tracked`,
    },
  ];

  return (
    <div className="insights-page">
      <div className="page-header">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-sub">Financial patterns and analysis</div>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="insights-grid">
        {insightCards.map((card, i) => (
          <div key={i} className={`insight-card ${card.highlight ? "insight-card-highlight" : ""}`}>
            <div className="insight-eyebrow">{card.eyebrow}</div>
            <div className={`insight-value ${card.highlight ? "insight-accent" : ""}`}>{card.value}</div>
            <div className="insight-label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col-insights">
        {/* Monthly Comparison */}
        <div className="monthly-comparison">
          <div className="comparison-title">Monthly Breakdown</div>
          <div className="comparison-sub">Income vs Expenses by month</div>
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Income</th>
                <th>Expenses</th>
                <th>Net</th>
                <th className="comp-bar-cell">Ratio</th>
              </tr>
            </thead>
            <tbody>
              {monthly.slice(-6).reverse().map((m, i) => {
                const incomeW = (m.income / maxMonthlyVal) * 100;
                const expW = (m.expenses / maxMonthlyVal) * 100;
                return (
                  <tr key={i}>
                    <td className="comp-month">{m.label}</td>
                    <td className="comp-income">+{formatCurrency(m.income)}</td>
                    <td className="comp-expense">-{formatCurrency(m.expenses)}</td>
                    <td className={`comp-net ${m.net >= 0 ? "net-positive" : "net-negative"}`}>
                      {m.net >= 0 ? "+" : ""}{formatCurrency(m.net)}
                    </td>
                    <td className="comp-bar-cell">
                      <div className="comp-bar-bg">
                        <div className="comp-bar-income" style={{ width: `${incomeW}%` }} />
                        <div className="comp-bar-exp" style={{ width: `${expW}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Top Categories */}
        <div className="top-cats">
          <div className="comparison-title">Top Spending Categories</div>
          <div className="comparison-sub">All time, by total amount</div>
          <div className="cat-list">
            {catBreakdown.slice(0, 8).map((cat, i) => {
              const pct = Math.round((cat.value / totalSpent) * 100);
              return (
                <div key={i} className="cat-item">
                  <div className="cat-rank">#{i + 1}</div>
                  <div className="cat-name">{cat.name}</div>
                  <div className="cat-bar-bg">
                    <div className="cat-bar" style={{ width: `${pct}%`, background: cat.color }} />
                  </div>
                  <div className="cat-amt">{formatCurrency(cat.value)}</div>
                  <div className="cat-pct">{pct}%</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}