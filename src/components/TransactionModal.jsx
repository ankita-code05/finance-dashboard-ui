import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { categories, categoryColors } from "../data/mockData";

export default function TransactionModal({ existing, onClose }) {
  const { dispatch } = useApp();
  const isEdit = !!existing;

  const [form, setForm] = useState({
    name: "",
    amount: "",
    category: "Food & Dining",
    type: "expense",
    date: new Date().toISOString().split("T")[0],
    note: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        amount: Math.abs(existing.amount),
        category: existing.category,
        type: existing.type,
        date: existing.date,
        note: existing.note || "",
      });
    }
  }, [existing]);

  const handleSubmit = () => {
    if (!form.name || !form.amount || !form.date) return;
    const amt = parseFloat(form.amount);
    const payload = {
      id: existing?.id || Date.now(),
      name: form.name,
      amount: form.type === "expense" ? -Math.abs(amt) : Math.abs(amt),
      category: form.category,
      type: form.type,
      date: form.date,
      note: form.note,
    };
    dispatch({ type: isEdit ? "EDIT_TRANSACTION" : "ADD_TRANSACTION", payload });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-title">{isEdit ? "Edit Transaction" : "Add Transaction"}</div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input
            className="form-input"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Grocery Store"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input
              className="form-input"
              type="number"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="0"
              min="0"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select
              className="form-select"
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <input
            className="form-input"
            value={form.note}
            onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
            placeholder="Optional note"
          />
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            {isEdit ? "Save Changes" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}