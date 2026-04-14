export const formatCurrency = (amount) => {
  const abs = Math.abs(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(abs);
};

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const getFilteredTransactions = (transactions, filters) => {
  let result = [...transactions];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  }

  if (filters.type !== "all") {
    result = result.filter(t => t.type === filters.type);
  }

  if (filters.category !== "all") {
    result = result.filter(t => t.category === filters.category);
  }

  if (filters.dateFrom) {
    result = result.filter(t => t.date >= filters.dateFrom);
  }

  if (filters.dateTo) {
    result = result.filter(t => t.date <= filters.dateTo);
  }

  result.sort((a, b) => {
    let valA, valB;
    if (filters.sortBy === "date") { valA = a.date; valB = b.date; }
    else if (filters.sortBy === "amount") { valA = Math.abs(a.amount); valB = Math.abs(b.amount); }
    else if (filters.sortBy === "name") { valA = a.name; valB = b.name; }
    else if (filters.sortBy === "category") { valA = a.category; valB = b.category; }

    if (filters.sortDir === "asc") return valA > valB ? 1 : -1;
    return valA < valB ? 1 : -1;
  });

  return result;
};

export const exportToCSV = (transactions) => {
  const header = ["Date", "Name", "Category", "Type", "Amount"];
  const rows = transactions.map(t => [
    t.date, t.name, t.category, t.type, t.amount
  ]);
  const csv = [header, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
};

export const exportToJSON = (transactions) => {
  const json = JSON.stringify(transactions, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions.json";
  a.click();
  URL.revokeObjectURL(url);
};