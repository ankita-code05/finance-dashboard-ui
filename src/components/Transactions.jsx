import React, { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { categories, categoryColors } from "../data/mockData";
import { formatCurrency, formatDate, getFilteredTransactions, exportToCSV, exportToJSON } from "../utils/helpers";
import TransactionModal from "./TransactionModal";
import "../styles/Transactions.css";

const PAGE_SIZE = 12;

export default function Transactions() {
  const { state, dispatch } = useApp();
  const [modal, setModal] = useState(null); // null | "add" | transaction obj
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => getFilteredTransactions(state.transactions, state.filters), [state.transactions, state.filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const isAdmin = state.role === "admin";

  const setFilter = (obj) => {
    dispatch({ type: "SET_FILTER", payload: obj });
    setPage(1);
  };

  const sortBy = (col) => {
    if (state.filters.sortBy === col) {
      setFilter({ sortDir: state.filters.sortDir === "asc" ? "desc" : "asc" });
    } else {
      setFilter({ sortBy: col, sortDir: "desc" });
    }
  };

  const sortArrow = (col) => {
    if (state.filters.sortBy !== col) return "";
    return state.filters.sortDir === "asc" ? " ▲" : " ▼";
  };

  const deleteTransaction = (id) => {
    if (window.confirm("Delete this transaction?")) {
      dispatch({ type: "DELETE_TRANSACTION", payload: id });
    }
  };

  return (
    <div className="transactions-page">
      {modal && (
        <TransactionModal
          existing={modal === "add" ? null : modal}
          onClose={() => setModal(null)}
        />
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-sub">{filtered.length} records found</div>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setModal("add")}>
            + Add Transaction
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input
            className="search-input"
            placeholder="Search transactions..."
            value={state.filters.search}
            onChange={e => setFilter({ search: e.target.value })}
          />
        </div>

        <select
          className="filter-select"
          value={state.filters.type}
          onChange={e => setFilter({ type: e.target.value })}
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          className="filter-select"
          value={state.filters.category}
          onChange={e => setFilter({ category: e.target.value })}
        >
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <input
          className="date-input"
          type="date"
          value={state.filters.dateFrom}
          onChange={e => setFilter({ dateFrom: e.target.value })}
          title="From date"
        />
        <input
          className="date-input"
          type="date"
          value={state.filters.dateTo}
          onChange={e => setFilter({ dateTo: e.target.value })}
          title="To date"
        />

        <button
          className="btn btn-ghost"
          onClick={() => { dispatch({ type: "RESET_FILTERS" }); setPage(1); }}
        >
          Clear
        </button>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-header-bar">
          <div className="table-count">Showing {Math.min(PAGE_SIZE, filtered.length)} of {filtered.length}</div>
          <div className="export-btns">
            <button className="btn btn-ghost" onClick={() => exportToCSV(filtered)}>↓ CSV</button>
            <button className="btn btn-ghost" onClick={() => exportToJSON(filtered)}>↓ JSON</button>
          </div>
        </div>

        <div className="table-wrap">
          {pageData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <div className="empty-text">No transactions match your filters</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th className={state.filters.sortBy === "date" ? "sorted" : ""} onClick={() => sortBy("date")}>
                    Date{sortArrow("date")}
                  </th>
                  <th className={state.filters.sortBy === "name" ? "sorted" : ""} onClick={() => sortBy("name")}>
                    Description{sortArrow("name")}
                  </th>
                  <th className={state.filters.sortBy === "category" ? "sorted" : ""} onClick={() => sortBy("category")}>
                    Category{sortArrow("category")}
                  </th>
                  <th>Type</th>
                  <th className={state.filters.sortBy === "amount" ? "sorted" : ""} onClick={() => sortBy("amount")}>
                    Amount{sortArrow("amount")}
                  </th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {pageData.map(txn => {
                  const color = categoryColors[txn.category] || "#888";
                  return (
                    <tr key={txn.id}>
                      <td>
                        <div className="txn-date">{formatDate(txn.date)}</div>
                      </td>
                      <td className="txn-name-cell">{txn.name}</td>
                      <td>
                        <span className="category-tag" style={{ background: color + "22", color }}>
                          {txn.category}
                        </span>
                      </td>
                      <td>
                        <span className={`type-badge type-${txn.type}`}>{txn.type}</span>
                      </td>
                      <td>
                        <span className={`txn-amount ${txn.type === "income" ? "amount-income" : "amount-expense"}`}>
                          {txn.type === "income" ? "+" : "-"}{formatCurrency(txn.amount)}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div className="action-btns">
                            <button className="icon-btn" onClick={() => setModal(txn)} title="Edit">✎</button>
                            <button className="icon-btn danger" onClick={() => deleteTransaction(txn.id)} title="Delete">✕</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc, p, i, arr) => {
                if (i > 0 && arr[i - 1] !== p - 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`e${i}`} style={{ color: "var(--text-muted)", fontSize: 12 }}>…</span>
                ) : (
                  <button key={p} className={`page-btn ${page === p ? "active" : ""}`} onClick={() => setPage(p)}>{p}</button>
                )
              )}
            <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
          </div>
        )}
      </div>
    </div>
  );
}