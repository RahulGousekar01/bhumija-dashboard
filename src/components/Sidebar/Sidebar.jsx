import React from "react";
import "./Sidebar.css";

const ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "▦" },
  { key: "route-application", label: "Route Application", icon: "⇄" },
];

function Sidebar({ page = "dashboard", onNavigate = () => {} }) {
  return (
    <aside className="app-sidebar">
      <nav className="sidebar-nav">
        {ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            title={item.label}
            aria-current={page === item.key ? "page" : undefined}
            className={`sidebar-item${page === item.key ? " sidebar-item-active" : ""}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="sidebar-icon">{item.icon}</span>

            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <span className="sidebar-version">Bhumija Portal</span>
      </div>
    </aside>
  );
}

export default Sidebar;
