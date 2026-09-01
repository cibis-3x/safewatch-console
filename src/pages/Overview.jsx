import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchIncidents, fetchAnalytics } from "../api/client.js";
import { KpiCard, SectionHeader, SeverityBadge } from "../components/Kit.jsx";
import { SkeletonRows } from "../components/States.jsx";
import { MODEL_INFO } from "../data/verifiedResults.js";
import {
  IconFire, IconSmoke, IconHelmet, IconAlertTriangle,
  IconModel, IconLive, IconCamera, IconPulse,
} from "../components/icons.jsx";
import "./Overview.css";

function isToday(iso) {
  const d = new Date(iso);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

export default function Overview({ backendOnline }) {
  const [incidents, setIncidents] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [inc, an] = await Promise.all([fetchIncidents(), fetchAnalytics()]);
        if (!cancelled) { setIncidents(inc); setAnalytics(an); setLoadError(false); }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    }
    load();
    const id = setInterval(load, 20000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  const loading = incidents === null && !loadError;
  const activeIncidents = incidents ? incidents.filter((i) => i.tier === "CRITICAL" || i.tier === "HIGH").length : null;
  const detectionsToday = incidents ? incidents.filter((i) => isToday(i.timestamp)).length : null;
  const fireCount = analytics?.hazard_counts?.fire ?? null;
  const smokeCount = analytics?.hazard_counts?.smoke ?? null;
  const helmetCount = analytics?.hazard_counts?.no_helmet ?? null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="grid grid--kpi">
        <KpiCard icon={IconFire} label="Fire Detected" tone="critical"
          value={loadError ? "--" : loading ? "--" : (fireCount ?? "--")}
          hint="Logged incidents containing a fire detection" />
        <KpiCard icon={IconSmoke} label="Smoke Detected" tone="warning"
          value={loadError ? "--" : loading ? "--" : (smokeCount ?? "--")}
          hint="Logged incidents containing a smoke detection" />
        <KpiCard icon={IconHelmet} label="No Helmet" tone="warning"
          value={loadError ? "--" : loading ? "--" : (helmetCount ?? "--")}
          hint="Logged incidents containing a missing-helmet detection" />
        <KpiCard icon={IconAlertTriangle} label="Active Incidents" tone="critical"
          value={loadError ? "--" : loading ? "--" : (activeIncidents ?? "--")}
          hint="Critical / High severity, most recent 100 events" />
      </div>

      <div className="grid grid--2">
        <div className="panel ovpanel">
          <SectionHeader eyebrow="Safety Operations Center" title="System Status" />
          <div className="statusrow">
            <StatusItem label="System" value={backendOnline ? "OPERATIONAL" : backendOnline === false ? "OFFLINE" : "CHECKING…"} tone={backendOnline ? "safe" : backendOnline === false ? "critical" : "info"} />
            <StatusItem label="Model" value={MODEL_INFO.architecture} tone="info" mono />
            <StatusItem label="Inference Engine" value={backendOnline ? "Connected" : "Offline"} tone={backendOnline ? "safe" : "critical"} />
            <StatusItem label="Camera Session" value="No active session" tone="neutral" hint="Start a session from Live Monitoring" />
          </div>
          <div className="ovpanel__cta">
            <Link to="/live" className="btn btn--primary">
              <IconLive width={15} height={15} /> Open Live Monitoring
            </Link>
            <Link to="/cameras" className="btn btn--ghost">
              <IconCamera width={15} height={15} /> Manage Cameras
            </Link>
          </div>
        </div>

        <div className="panel ovpanel">
          <SectionHeader eyebrow="Detection Model" title="Model Snapshot" action={<Link to="/model" className="btn btn--ghost" style={{ padding: "6px 10px", fontSize: 11.5 }}>View details</Link>} />
          <div className="modelsnap">
            <ModelRow label="Architecture" value={MODEL_INFO.architecture} />
            <ModelRow label="Task" value={MODEL_INFO.task} />
            <ModelRow label="Phase" value={MODEL_INFO.phase} />
            <ModelRow label="Classes" value={MODEL_INFO.classes.join(", ")} />
          </div>
        </div>
      </div>

      <div className="panel ovpanel">
        <SectionHeader
          eyebrow="Live Detection Events"
          title="Recent Activity"
          action={<Link to="/incidents" className="btn btn--ghost" style={{ padding: "6px 10px", fontSize: 11.5 }}>View all</Link>}
        />
        {loading && <SkeletonRows rows={4} />}
        {loadError && <div className="state state--error" style={{ padding: "24px 0" }}>Could not reach the SafeWatch backend at localhost:8000.</div>}
        {!loading && !loadError && incidents && incidents.length === 0 && (
          <div className="state state--empty" style={{ padding: "24px 0" }}>
            <IconPulse className="state__icon" />
            <div className="state__title">No safety incidents recorded</div>
            <div className="state__hint">Incidents appear here once Live Monitoring detects a hazard above the alert threshold.</div>
          </div>
        )}
        {!loading && !loadError && incidents && incidents.length > 0 && (
          <div className="eventlist">
            {incidents.slice(0, 6).map((inc, i) => (
              <div className="eventrow" key={i}>
                <SeverityBadge level={inc.tier} />
                <div className="eventrow__body">
                  <div className="eventrow__title">{(inc.hazards || []).join(", ") || "Hazard detected"}</div>
                  <div className="eventrow__meta">UHPS {Number(inc.uhps).toFixed(1)}</div>
                </div>
                <div className="eventrow__time mono">{new Date(inc.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusItem({ label, value, tone, mono, hint }) {
  return (
    <div className="statusitem">
      <div className="statusitem__label">{label}</div>
      <div className={`statusitem__value statusitem__value--${tone} ${mono ? "mono" : ""}`}>
        <span className="statusitem__dot pulse-dot" />
        {value}
      </div>
      {hint && <div className="statusitem__hint">{hint}</div>}
    </div>
  );
}

function ModelRow({ label, value }) {
  return (
    <div className="modelrow">
      <span className="modelrow__label">{label}</span>
      <span className="modelrow__value mono">{value}</span>
    </div>
  );
}
