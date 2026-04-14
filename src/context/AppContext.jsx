import React, { createContext, useContext, useReducer, useEffect } from "react";
import { mockTransactions } from "../data/mockData";

const AppContext = createContext();

const STORAGE_KEY = "finance_dashboard_state";

const getInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...parsed };
    }
  } catch {}
  return {
    transactions: mockTransactions,
    role: "viewer",
    darkMode: true,
    filters: {
      search: "",
      type: "all",
      category: "all",
      sortBy: "date",
      sortDir: "desc",
      dateFrom: "",
      dateTo: "",
    },
    activeTab: "dashboard",
  };
};

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, role: action.payload };
    case "TOGGLE_DARK":
      return { ...state, darkMode: !state.darkMode };
    case "SET_FILTER":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "RESET_FILTERS":
      return { ...state, filters: { search: "", type: "all", category: "all", sortBy: "date", sortDir: "desc", dateFrom: "", dateTo: "" } };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "EDIT_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map(t =>
          t.id === action.payload.id ? action.payload : t
        )
      };
    case "DELETE_TRANSACTION":
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, null, getInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);