import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

export const API = process.env.REACT_APP_API_URL || "http://localhost:8000";
export const WS  = API.replace("http", "ws");

export function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("ds_token") || "");
  const [username, setUsername] = useState(localStorage.getItem("ds_user") || "");
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ds_history")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ds_history", JSON.stringify(history));
  }, [history]);

  function login(tok, user) {
    setToken(tok);
    setUsername(user);
    localStorage.setItem("ds_token", tok);
    localStorage.setItem("ds_user", user);
  }

  function logout() {
    setToken("");
    setUsername("");
    localStorage.removeItem("ds_token");
    localStorage.removeItem("ds_user");
  }

  function addHistoryItem(item) {
    setHistory(prev => [item, ...prev].slice(0, 50)); // Keep the last 50 summaries
  }

  function clearHistory() {
    setHistory([]);
  }

  return (
    <AppContext.Provider value={{ token, username, history, login, logout, addHistoryItem, clearHistory }}>
      {children}
    </AppContext.Provider>
  );
}
