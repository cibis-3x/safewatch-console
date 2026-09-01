import { IconBell, IconSearch } from "./icons.jsx";
import "./Topbar.css";

export default function Topbar({ title, subtitle, backendOnline }) {
  return (
    <header className="topbar">
      <div className="topbar__title">
        <h1>{title}</h1>
        {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
      </div>

      <div className="topbar__search">
        <IconSearch className="topbar__searchicon" />
        <input placeholder="Search incidents, cameras, classes…" />
      </div>

      <div className="topbar__right">
        <div className={`pill ${backendOnline ? "pill--safe" : "pill--critical"}`}>
          <span className="pill__dot pulse-dot" />
          {backendOnline ? "Backend Connected" : "Backend Offline"}
        </div>
        <button className="topbar__iconbtn" aria-label="Notifications">
          <IconBell />
        </button>
        <div className="topbar__avatar">SW</div>
      </div>
    </header>
  );
}
