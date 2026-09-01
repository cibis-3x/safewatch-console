import { useEffect, useMemo, useState } from "react";
import { fetchAnalytics, fetchIncidents } from "../api/client.js";
import { SectionHeader } from "../components/Kit.jsx";
import { EmptyState, ErrorState, SkeletonRows } from "../components/States.jsx";
import { IconAnalytics, IconCamera, IconPulse } from "../components/icons.jsx";
import "./Analytics.css";

const TIER_COLOR = { CRITICAL: "var(--critical)", HIGH: "var(--critical)", MEDIUM: "var(--warning)", LOW: "var(--safe)" };
const HAZARD_COLOR = {
  fire: "var(--critical)", smoke: "var(--text-soft)", no_helmet: "var(--warning)",
  no_vest: "#a855f7", no_gloves: "#f97316", no_goggles: "var(--safe)",
  zone_intrusion: "var(--info)", person_fall: "#ec4899",
};
const RANGES = [{ id: 7, label: "7 days" }, { id: 30, label: "30 days" }, { id: 90, label: "90 days" }];

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [incidents, setIncidents] = useState(null);
  const [error, setError] = useState(false);
  const [range, setRange] = useState(30);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [a, i] = await Promise.all([fetchAnalytics(), fetchIncidents()]);
        if (!cancelled) { setAnalytics(a); setIncidents(i); }
      } catch { if (!cancelled) setError(true); }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const loading = analytics === null && !error;

  const timeSeries = useMemo(() => {
    if (!incidents) return [];
    const cutoff = Date.now() - range * 86400000;
    const byDay = {};
    incidents.forEach((inc) => {
      const t = new Date(inc.timestamp).getTime();
      if (t < cutoff) return;
      const day = new Date(inc.timestamp).toISOString().slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
    });
    return Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b));
  }, [incidents, range]);

  const hazardCounts = analytics?.hazard_counts || {};
  const tierCounts = analytics?.tiers || {};
  const hasHazardData = Object.values(hazardCounts).some((v) => v > 0);
  const hasTierData = Object.values(tierCounts).some((v) => v > 0);
  const maxHazard = Math.max(1, ...Object.values(hazardCounts));
  const maxTier = Math.max(1, ...Object.values(tierCounts));
  const maxSeries = Math.max(1, ...timeSeries.map(([, v]) => v));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <SectionHeader
        eyebrow="Analytics"
        title={analytics ? `${analytics.total} total incidents logged` : "Detection Analytics"}
        action={
          <div className="rangepicker">
            {RANGES.map((r) => (
              <button key={r.id} className={`chip ${range === r.id ? "chip--active" : ""}`} onClick={() => setRange(r.id)}>
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {loading && <div className="panel" style={{ padding: 24 }}><SkeletonRows rows={5} /></div>}
      {error && <div className="panel"><ErrorState hint="Could not reach the SafeWatch backend at localhost:8000." /></div>}

      {!loading && !error && (
        <>
          <div className="panel chartpanel">
            <SectionHeader eyebrow="Trend" title="Detection Frequency Over Time" />
            {timeSeries.length === 0 ? (
              <EmptyState icon={IconAnalytics} title="No historical detection data available" hint={`No incidents were logged in the last ${range} days. Run Live Monitoring to begin generating data.`} />
            ) : (
              <div className="timeseries">
                {timeSeries.map(([day, count]) => (
                  <div className="timeseries__col" key={day} title={`${day}: ${count}`}>
                    <div className="timeseries__bar" style={{ height: `${(count / maxSeries) * 100}%` }} />
                    <span className="timeseries__label">{day.slice(5)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid--2">
            <div className="panel chartpanel">
              <SectionHeader eyebrow="Breakdown" title="Class Distribution" />
              {!hasHazardData ? (
                <EmptyState title="No historical detection data available" hint="Class distribution will populate once incidents are logged." />
              ) : (
                <div className="hbars">
                  {Object.entries(hazardCounts).map(([cls, count]) => (
                    <HBar key={cls} label={cls} value={count} max={maxHazard} color={HAZARD_COLOR[cls] || "var(--accent)"} />
                  ))}
                </div>
              )}
            </div>

            <div className="panel chartpanel">
              <SectionHeader eyebrow="Breakdown" title="Alert Severity Distribution" />
              {!hasTierData ? (
                <EmptyState title="No historical detection data available" hint="Severity distribution will populate once incidents are logged." />
              ) : (
                <div className="hbars">
                  {Object.entries(tierCounts).map(([t, count]) => (
                    <HBar key={t} label={t} value={count} max={maxTier} color={TIER_COLOR[t] || "var(--accent)"} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid--2">
            <div className="panel chartpanel">
              <SectionHeader eyebrow="Breakdown" title="Camera Activity" />
              <EmptyState icon={IconCamera} title="Camera data not available" hint="The current backend does not associate incidents with a camera identifier. This panel is ready to render real data once that field is added." />
            </div>
            <div className="panel chartpanel">
              <SectionHeader eyebrow="Breakdown" title="Detection Confidence Distribution" />
              <EmptyState icon={IconPulse} title="Confidence data not available" hint="The incident log does not currently persist per-detection confidence values. This panel is ready to render real data once that field is added." />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function HBar({ label, value, max, color }) {
  return (
    <div className="hbar">
      <div className="hbar__top">
        <span className="hbar__label">{label}</span>
        <span className="hbar__value mono">{value}</span>
      </div>
      <div className="hbar__track">
        <div className="hbar__fill" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}
