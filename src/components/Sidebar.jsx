import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import "../styles/Sidebar.css";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "⬡", section: "MAIN" },
  { id: "transactions", label: "Transactions", icon: "⇄", section: "MAIN" },
  { id: "insights", label: "Insights", icon: "◈", section: "ANALYSIS" },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const setTab = (tab) => {
    dispatch({ type: "SET_TAB", payload: tab });
    setMobileOpen(false);
  };

  const grouped = navItems.reduce((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {});

  const SidebarContent = () => (
    <>
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <div className="logo-icon">₹</div>
          <div>
            <div className="logo-text">Ledger</div>
            <div className="logo-sub">Finance OS</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {Object.entries(grouped).map(([section, items]) => (
          <div key={section}>
            <div className="nav-section-label">{section}</div>
            {items.map(item => (
              <button
                key={item.id}
                className={`nav-item ${state.activeTab === item.id ? "active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="role-selector">
          <span className="role-label">Role</span>
          <select
            className="role-select"
            value={state.role}
            onChange={e => dispatch({ type: "SET_ROLE", payload: e.target.value })}
          >
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <button className="theme-toggle" onClick={() => dispatch({ type: "TOGGLE_DARK" })}>
          <span>{state.darkMode ? "🌙" : "☀️"}</span>
          <span style={{ fontSize: 12 }}>{state.darkMode ? "Dark" : "Light"}</span>
          <div className={`toggle-switch ${state.darkMode ? "on" : ""}`}>
            <div className="toggle-knob" />
          </div>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="mobile-header">
        <button className="hamburger" onClick={() => setMobileOpen(true)}>
          <span /><span /><span />
        </button>
        <div className="logo-text">Ledger</div>
      </header>

      {/* Mobile Overlay */}
      <div
        className={`sidebar-overlay ${mobileOpen ? "open" : ""}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <SidebarContent />
      </aside>
    </>
  );
}