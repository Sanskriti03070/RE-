import { useEffect, useState, useMemo } from "react";
import Papa from "papaparse";

import "./styles/layout.css";
import "./styles/components.css";
import "./styles/global.css";

import { buildSystemPrompt } from "./utils/dataHelpers";
import { C } from "./utils/constants";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Chat from "./pages/Chat";

// Navigation
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "students", label: "Students", icon: "👥" },
  { id: "chat", label: "AI Chat", icon: "💬" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Load Google Sheets data safely
  useEffect(() => {
    const url =
      "https://docs.google.com/spreadsheets/d/1JQDtNgysbS2_j9iOMC9epSILj8QB7Xvf3WqRAbDi0Vg/export?format=csv&gid=1558707366";

    Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        console.log("DATA:", results.data);
        setData(results.data);
        setLoading(false);
      },
      error: (err) => {
        console.error("CSV Error:", err);
        setLoading(false);
      },
    });
  }, []);

  // AI prompt
  const systemPrompt = useMemo(() => buildSystemPrompt(data), [data]);

  const pageTitle = NAV.find((n) => n.id === page)?.label ?? "";

  // ✅ Loading screen (prevents blank crash)
  if (loading) {
    return <h1 style={{ padding: "20px" }}>Loading data...</h1>;
  }

  return (
    <div className="layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sb-logo">
          <div className="sb-logo-title">RE: Student Well-being</div>
          <div className="sb-logo-sub">
            ML Dashboard · {data.length} responses
          </div>
        </div>

        <nav className="sb-nav">
          {NAV.map((n) => (
            <div
              key={n.id}
              className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => setPage(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              {n.label}
            </div>
          ))}
        </nav>

        <div className="sb-footer">
          <span>v1.0 · {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Main */}
      <div className="main">
        <div className="topbar">
          <div className="topbar-title">{pageTitle}</div>
          <div className="topbar-badge">{data.length} responses</div>
        </div>

        <div className="content">
          {page === "dashboard" && <Dashboard rows={data} />}
          {page === "students" && <Students rows={data} />}
          {page === "chat" && <Chat systemPrompt={systemPrompt} />}
        </div>
      </div>
    </div>
  );
}
