import React, { useMemo } from "react";
import { useApp } from "../context/AppContext";
import { getMonthlyData, getCategoryBreakdown } from "../data/mockData";
import { formatCurrency } from "../utils/helpers";
import "../styles/Charts.css";

export function BarChart() {
  const { state } = useApp();
  const monthly = useMemo(() => getMonthlyData(state.transactions).slice(-6), [state.transactions]);

  const maxVal = Math.max(...monthly.flatMap(m => [m.income, m.expenses]), 1);

  return (
    <div className="chart-card">
      <div className="chart-title">Income vs Expenses</div>
      <div className="chart-subtitle">Last 6 months</div>

      <div className="bar-chart-wrap">
        {monthly.map((m, i) => (
          <div key={i} className="bar-group">
            <div className="bars-pair">
              <div
                className="bar-item"
                style={{
                  height: `${(m.income / maxVal) * 100}%`,
                  background: "var(--accent-green)",
                  opacity: 0.85,
                }}
              >
                <div className="bar-tooltip">{formatCurrency(m.income)}</div>
              </div>
              <div
                className="bar-item"
                style={{
                  height: `${(m.expenses / maxVal) * 100}%`,
                  background: "var(--accent-red)",
                  opacity: 0.75,
                }}
              >
                <div className="bar-tooltip">{formatCurrency(m.expenses)}</div>
              </div>
            </div>
            <div className="bar-label">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-dot" style={{ background: "var(--accent-green)" }} />
          <span>Income</span>
        </div>
        <div className="legend-item">
          <div className="legend-dot" style={{ background: "var(--accent-red)" }} />
          <span>Expenses</span>
        </div>
      </div>
    </div>
  );
}

export function DonutChart() {
  const { state } = useApp();
  const data = useMemo(() => getCategoryBreakdown(state.transactions).slice(0, 7), [state.transactions]);

  const total = data.reduce((s, d) => s + d.value, 0);

  // Build SVG arcs
  const R = 50, cx = 65, cy = 65, strokeW = 14;
  const circumference = 2 * Math.PI * R;

  let cumulativePct = 0;
  const arcs = data.map(d => {
    const pct = d.value / total;
    const offset = circumference * (1 - cumulativePct);
    const dashArr = `${circumference * pct} ${circumference * (1 - pct)}`;
    cumulativePct += pct;
    return { ...d, pct, dashArr, offset };
  });

  if (data.length === 0) return null;

  return (
    <div className="chart-card">
      <div className="chart-title">Spending by Category</div>
      <div className="chart-subtitle">All time breakdown</div>

      <div className="donut-wrap">
        <div className="donut-svg-wrap">
          <svg width="130" height="130" viewBox="0 0 130 130">
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--bg-elevated)" strokeWidth={strokeW} />
            {arcs.map((arc, i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={R}
                fill="none"
                stroke={arc.color}
                strokeWidth={strokeW}
                strokeDasharray={arc.dashArr}
                strokeDashoffset={arc.offset}
                transform={`rotate(-90 ${cx} ${cy})`}
                strokeLinecap="butt"
                style={{ transition: "stroke-dasharray 0.5s ease" }}
              />
            ))}
          </svg>
          <div className="donut-center">
            <div className="donut-center-value">{formatCurrency(total)}</div>
            <div className="donut-center-label">Total</div>
          </div>
        </div>

        <div className="donut-legend">
          {arcs.map((arc, i) => (
            <div key={i} className="donut-legend-item">
              <div className="donut-legend-dot" style={{ background: arc.color }} />
              <span className="donut-legend-name">{arc.name}</span>
              <div className="donut-legend-bar-wrap">
                <div className="donut-legend-bar" style={{ width: `${arc.pct * 100}%`, background: arc.color }} />
              </div>
              <span className="donut-legend-pct">{Math.round(arc.pct * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}