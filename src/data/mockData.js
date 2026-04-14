export const categories = [
  "Housing", "Food & Dining", "Transport", "Health", "Shopping",
  "Entertainment", "Utilities", "Education", "Investments", "Salary", "Freelance", "Other"
];

export const categoryColors = {
  "Housing": "#D4A853",
  "Food & Dining": "#E07B5A",
  "Transport": "#5A9EE0",
  "Health": "#5AE0A0",
  "Shopping": "#C45AE0",
  "Entertainment": "#E0C45A",
  "Utilities": "#5AE0D4",
  "Education": "#E05A8A",
  "Investments": "#8AE05A",
  "Salary": "#4CAF7D",
  "Freelance": "#7D8AE0",
  "Other": "#8A8A8A"
};

export const generateTransactions = () => {
  const transactions = [];
  const now = new Date(2025, 3, 14); // April 14, 2025

  const expenseTemplates = [
    { name: "Rent Payment", category: "Housing", amount: -18500, type: "expense" },
    { name: "Electricity Bill", category: "Utilities", amount: -1200, type: "expense" },
    { name: "Netflix Subscription", category: "Entertainment", amount: -649, type: "expense" },
    { name: "Grocery Store", category: "Food & Dining", amount: -3200, type: "expense" },
    { name: "Uber Ride", category: "Transport", amount: -450, type: "expense" },
    { name: "Gym Membership", category: "Health", amount: -1500, type: "expense" },
    { name: "Amazon Purchase", category: "Shopping", amount: -2100, type: "expense" },
    { name: "Restaurant Dinner", category: "Food & Dining", amount: -1800, type: "expense" },
    { name: "Metro Card Recharge", category: "Transport", amount: -500, type: "expense" },
    { name: "Online Course", category: "Education", amount: -3500, type: "expense" },
    { name: "Medical Checkup", category: "Health", amount: -800, type: "expense" },
    { name: "Movie Tickets", category: "Entertainment", amount: -600, type: "expense" },
    { name: "Mutual Fund SIP", category: "Investments", amount: -5000, type: "expense" },
    { name: "Internet Bill", category: "Utilities", amount: -699, type: "expense" },
    { name: "Coffee Shop", category: "Food & Dining", amount: -350, type: "expense" },
    { name: "Clothing Store", category: "Shopping", amount: -4500, type: "expense" },
    { name: "Water Bill", category: "Utilities", amount: -200, type: "expense" },
    { name: "Fuel", category: "Transport", amount: -2000, type: "expense" },
  ];

  const incomeTemplates = [
    { name: "Monthly Salary", category: "Salary", amount: 75000, type: "income" },
    { name: "Freelance Project", category: "Freelance", amount: 25000, type: "income" },
    { name: "Investment Returns", category: "Investments", amount: 8500, type: "income" },
    { name: "Bonus", category: "Salary", amount: 15000, type: "income" },
    { name: "Dividend", category: "Investments", amount: 3200, type: "income" },
  ];

  let id = 1;
  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const month = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1);

    // Add income transactions
    incomeTemplates.slice(0, monthOffset === 0 ? 3 : 2).forEach((t, i) => {
      const d = new Date(month.getFullYear(), month.getMonth(), (i + 1) * 3);
      transactions.push({
        id: id++,
        name: t.name,
        category: t.category,
        amount: t.amount + Math.floor(Math.random() * 2000 - 1000),
        type: t.type,
        date: d.toISOString().split("T")[0],
        note: ""
      });
    });

    // Add expense transactions
    const numExpenses = 10 + Math.floor(Math.random() * 6);
    const shuffled = [...expenseTemplates].sort(() => Math.random() - 0.5).slice(0, numExpenses);
    shuffled.forEach((t, i) => {
      const day = 1 + Math.floor(Math.random() * 27);
      const d = new Date(month.getFullYear(), month.getMonth(), day);
      transactions.push({
        id: id++,
        name: t.name,
        category: t.category,
        amount: t.amount + Math.floor(Math.random() * 500 - 250),
        type: t.type,
        date: d.toISOString().split("T")[0],
        note: ""
      });
    });
  }

  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const mockTransactions = generateTransactions();

export const getMonthlyData = (transactions) => {
  const months = {};
  transactions.forEach(t => {
    const month = t.date.slice(0, 7);
    if (!months[month]) months[month] = { income: 0, expenses: 0 };
    if (t.type === "income") months[month].income += t.amount;
    else months[month].expenses += Math.abs(t.amount);
  });
  return Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      label: new Date(month + "-01").toLocaleString("default", { month: "short", year: "2-digit" }),
      income: data.income,
      expenses: data.expenses,
      net: data.income - data.expenses
    }));
};

export const getCategoryBreakdown = (transactions) => {
  const cats = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    const cat = t.category;
    cats[cat] = (cats[cat] || 0) + Math.abs(t.amount);
  });
  return Object.entries(cats)
    .map(([name, value]) => ({ name, value, color: categoryColors[name] || "#888" }))
    .sort((a, b) => b.value - a.value);
};