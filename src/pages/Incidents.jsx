import { useEffect, useMemo, useState } from "react";
import { fetchIncidents } from "../api/client.js";
import { SectionHeader, SeverityBadge, Modal } from "../components/Kit.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/States.jsx";
import { IconFilter, IconIncidents } from "../components/icons.jsx";
import "./Incidents.css";

const TIER_FILTERS = [
  { id: "all", label: "All" },
  { id: "CRITICAL", label: "Critical" },
  { id: "HIGH", label: "Critical" }, // grouped visually with CRITICAL below
  { id: "MEDIUM", label: "Warning" },
];

export default function Incidents({ backendOnline }) {
  const [incidents, setIncidents] = useState(null);
  const [error, setError] = useState(false);
  const [tierFilter, setTierFilter] = useState("all");
  const [hazardFilter, setHazardFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  async function load() {
    setError(false);
    try {
      const data = await fetchIncidents();
      setIncidents(data);
    } catch {
      setError(true);
    }
  }

  useEffect(() => { load(); }, []);

  const allHazards = useMemo(() => {
    if (!incidents) return [];
    const set = new Set();
    incidents.forEach((i) => (i.hazards || []).forEach((h) => set.add(h)));
    return [...set].sort();
  }, [incidents]);

  const filtered = useMemo(() => {
    if (!incidents) return [];
    return incidents.filter((inc) => {
      if (tierFilter !== "all") {
        if (tierFilter === "CRITICAL" && !["CRITICAL", "HIGH"].includes(inc.tier)) return false;
        if (tierFilter === "MEDIUM" && inc.tier !== "MEDIUM" && inc.tier !== "LOW") return false;
      }
      if (hazardFilter !== "all" && !(inc.hazards || []).includes(hazardFilter)) return false;
      return true;
    });
  }, [incidents, tierFilter, hazardFilter]);

  const loading = incidents === null && !error;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <SectionHeader
        eyebrow="Incident Center"
        title={`${incidents ? filtered.length : "--"} events`}
        action={<button className="btn btn--ghost" onClick={load}>Refresh</button>}
      />

      <div className="panel filterbar">
        <div className="filterbar__group">
          <span className="filterbar__label"><IconFilter width={13} height={13} /> Severity</span>
          {["all", "CRITICAL", "MEDIUM"].map((f) => (
            <button
              key={f}
              className={`chip ${tierFilter === f ? "chip--active" : ""}`}
              onClick={() => setTierFilter(f)}
            >
              {f === "all" ? "All" : f === "CRITICAL" ? "Critical" : "Warning"}
            </button>
          ))}
        </div>
        <div className="filterbar__group">
          <span className="filterbar__label">Detection type</span>
          <select className="filterbar__select" value={hazardFilter} onChange={(e) => setHazardFilter(e.target.value)}>
            <option value="all">All classes</option>
            {allHazards.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        <div className="filterbar__group filterbar__group--muted">
          Camera / date-range / confidence filters require additional fields not yet present in the backend incident log.
        </div>
      </div>

      <div className="panel">
        {loading && <div style={{ padding: 24 }}><SkeletonRows rows={6} /></div>}
        {error && <ErrorState hint="Could not reach the SafeWatch backend at localhost:8000." onRetry={load} />}
        {!loading && !error && filtered.length === 0 && (
          <EmptyState icon={IconIncidents} title="No safety incidents recorded" hint="Incidents are logged automatically when Live Monitoring detects a hazard scoring at or above the alert threshold." />
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="table-wrap">
            <table className="itable">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Detection</th>
                  <th>Confidence</th>
                  <th>Camera</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inc, i) => (
                  <tr key={i} onClick={() => setSelected(inc)} className="itable__row">
                    <td><SeverityBadge level={inc.tier} /></td>
                    <td className="itable__hazard">{(inc.hazards || []).join(", ") || "—"}</td>
                    <td className="mono itable__muted">--</td>
                    <td className="itable__muted">--</td>
                    <td className="mono">{new Date(inc.timestamp).toLocaleString()}</td>
                    <td><span className="badge badge--info">LOGGED</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Incident Detail">
        {selected && (
          <div className="incidentdetail">
            <div className="incidentdetail__evidence">
              <EmptyState title="No evidence frame stored" hint="Detection frames are streamed live and are not currently persisted to the incident log." />
            </div>
            <div className="incidentdetail__grid">
              <DetailRow label="Detection" value={(selected.hazards || []).join(", ") || "—"} />
              <DetailRow label="Severity" value={<SeverityBadge level={selected.tier} />} />
              <DetailRow label="UHPS" value={Number(selected.uhps).toFixed(2)} mono />
              <DetailRow label="Timestamp" value={new Date(selected.timestamp).toLocaleString()} mono />
              <DetailRow label="Camera" value="Not available" />
              <DetailRow label="Confidence" value="Not available" />
              <DetailRow label="Status" value={<span className="badge badge--info">LOGGED</span>} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="detailrow">
      <span className="detailrow__label">{label}</span>
      <span className={`detailrow__value ${mono ? "mono" : ""}`}>{value}</span>
    </div>
  );
}
