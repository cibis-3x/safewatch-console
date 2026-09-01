import { NavLink } from "react-router-dom";
import {
  IconOverview, IconLive, IconIncidents, IconAnalytics,
  IconModel, IconDataset, IconCamera, IconSettings, IconChevronLeft,
} from "./icons.jsx";
import "./Sidebar.css";

const NAV = [
  { to: "/", label: "Overview", icon: IconOverview, end: true },
  { to: "/live", label: "Live Monitoring", icon: IconLive },
  { to: "/incidents", label: "Incidents", icon: IconIncidents },
  { to: "/analytics", label: "Analytics", icon: IconAnalytics },
  { to: "/model", label: "Model Intelligence", icon: IconModel },
  { to: "/dataset", label: "Dataset Intelligence", icon: IconDataset },
  { to: "/cameras", label: "Cameras", icon: IconCamera },
  { to: "/settings", label: "Settings", icon: IconSettings },
];

export default function Sidebar({ collapsed, onToggle, backendOnline }) {
  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      <div className="sidebar__brand">
        <div className="sidebar__mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 2 17 5.4v5.1c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V5.4L10 2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
            <path d="M7 10.2 9.2 12.5 13.3 7.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        {!collapsed && (
          <div className="sidebar__brandtext">
            <div className="sidebar__title">SAFEWATCH</div>
            <div className="sidebar__subtitle">Industrial Safety Intelligence</div>
          </div>
        )}
        <button className="sidebar__collapse" onClick={onToggle} aria-label="Toggle sidebar">
          <IconChevronLeft style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar__link ${isActive ? "sidebar__link--active" : ""}`}
            title={collapsed ? label : undefined}
          >
            <Icon className="sidebar__icon" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__status">
          <span className={`status-chip ${backendOnline ? "status-chip--safe" : "status-chip--critical"}`}>
            <span className="status-chip__dot" />
            {!collapsed && (backendOnline ? "System Operational" : "Backend Unreachable")}
          </span>
        </div>
        <div className="sidebar__user">
          <div className="sidebar__avatar">SW</div>
          {!collapsed && (
            <div className="sidebar__usertext">
              <div className="sidebar__username">Operator</div>
              <div className="sidebar__userrole">Safety Analyst</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
