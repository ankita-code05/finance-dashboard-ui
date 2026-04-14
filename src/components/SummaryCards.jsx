import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { formatCurrency, getFilteredTransactions } from "../utils/helpers";
import "../styles/SummaryCards.css";

export default function SummaryCards() {
  const { state } = useApp();

  const stats = useMemo(() => {
    const txns = state.transactions;

    // Current month
    const now = new Date();
    const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1);
    const prevStr = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, "0")}`;

    const currMonthTxns = txns.filter(t => t.date.startsWith(monthStr));
    const prevMonthTxns = txns.filter(t => t.date.startsWith(prevStr));

    const totalIncome = txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpenses = txns.filter(t => t.type === "expense").reduce((s, t) => s + Math.abs(t.amount), 0);
    const balance = totalIncome - totalExpenses;

    const currIncome = currMonthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const prevIncome = prevMonthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);

    const currExp = currMonthTxns.filter(t => t.type === "expense").reduce((s, t) => s + Math.abs(t.amount), 0);
    const prevExp = prevMonthTxns.filter(t => t.type === "expense").reduce((s, t) => s + Math.abs(t.amount), 0);

    const savings = currIncome - currExp;
    const savingsRate = currIncome > 0 ? Math.round((savings / currIncome) * 100) : 0;

    const incomeChange = prevIncome > 0 ? Math.round(((currIncome - prevIncome) / prevIncome) * 100) : 0;
    const expChange = prevExp > 0 ? Math.round(((currExp - prevExp) / prevExp) * 100) : 0;

    return { balance, totalIncome, totalExpenses, currIncome, currExp, savings, savingsRate, incomeChange, expChange };
  }, [state.transactions]);

  const cards = [
    {
      cls: "card-balance",
      iconCls: "icon-gold",
      icon: "◈",
      label: "Net Balance",
      amount: stats.balance,
      amountCls: "text-gold",
      sub: "All time net",
      trend: null,
    },
    {
      cls: "card-income",
      iconCls: "icon-green",
      icon: "↑",
      label: "Monthly Income",
      amount: stats.currIncome,
      amountCls: "text-green",
      sub: "This month",
      trend: stats.incomeChange,
      trendLabel: "vs last month",
    },
    {
      cls: "card-expense",
      iconCls: "icon-red",
      icon: "↓",
      label: "Monthly Expenses",
      amount: stats.currExp,
      amountCls: "text-red",
      sub: "This month",
      trend: -stats.expChange,
      trendLabel: "vs last month",
    },
    {
      cls: "card-savings",
      iconCls: "icon-blue",
      icon: "⬡",
      label: "Savings Rate",
      amount: stats.savingsRate,
      isPercent: true,
      amountCls: stats.savingsRate >= 20 ? "text-blue" : "text-red",
      sub: "Of monthly income",
      trend: null,
    },
  ];

  return (
    <div className="cards-grid">
      {cards.map((card, i) => (
        <div key={i} className={`summary-card ${card.cls}`}>
          <div className="card-header">
            <div className="card-label">{card.label}</div>
            <div className={`card-icon ${card.iconCls}`}>{card.icon}</div>
          </div>
          <div className={`card-amount ${card.amountCls}`}>
            {card.isPercent
              ? `${card.amount}%`
              : formatCurrency(card.amount)}
          </div>
          <div className="card-sub">
            <span>{card.sub}</span>
            {card.trend !== null && card.trend !== undefined && (
              <span className={`card-trend ${card.trend >= 0 ? "trend-up" : "trend-down"}`}>
                {card.trend >= 0 ? "▲" : "▼"} {Math.abs(card.trend)}%
              </span>
            )}
            {card.trendLabel && <span style={{ color: "var(--text-muted)", fontSize: 10 }}>{card.trendLabel}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}