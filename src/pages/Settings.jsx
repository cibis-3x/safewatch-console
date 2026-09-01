import { useEffect, useState } from "react";
import { fetchSeverityWeights, saveSeverityWeights } from "../api/client.js";
import { SectionHeader } from "../components/Kit.jsx";
import { SkeletonRows } from "../components/States.jsx";
import { MODEL_INFO } from "../data/verifiedResults.js";
import "./Settings.css";

export default function Settings({ backendOnline }) {
  const [weights, setWeights] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confThreshold, setConfThreshold] = useState(0.35);
  const [enabledClasses, setEnabledClasses] = useState({ fire: true, smoke: true, no_helmet: true });

  useEffect(() => {
    fetchSeverityWeights().then(setWeights).catch(() => setWeights(null));
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      const updated = await saveSeverityWeights(weights);
      setWeights(updated.weights || weights);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      /* leave saved=false; button will just be usable again */
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="panel settingssec">
        <SectionHeader eyebrow="Connected to backend.py" title="Alert Severity Weights" />
        <p className="settingssec__desc">
          These weights are read from and written to <code>GET/POST /config/severity</code> and directly change the
          UHPS formula used during Live Monitoring. This is the only setting on this page with real backend persistence.
        </p>
        {weights === null ? (
          <SkeletonRows rows={5} />
        ) : (
          <>
            <div className="weightgrid">
              {Object.entries(weights).map(([cls, val]) => (
                <div className="weightrow" key={cls}>
                  <div className="weightrow__top">
                    <span className="weightrow__label">{cls}</span>
                    <span className="mono weightrow__value">{Number(val).toFixed(1)}</span>
                  </div>
                  <input
                    type="range" min="0" max="5" step="0.1" value={val}
                    onChange={(e) => setWeights((w) => ({ ...w, [cls]: parseFloat(e.target.value) }))}
                  />
                </div>
              ))}
            </div>
            <div className="settingssec__actions">
              <button className="btn btn--primary" onClick={handleSave} disabled={saving || backendOnline === false}>
                {saving ? "Saving…" : "Save Weights"}
              </button>
              {saved && <span className="badge badge--safe">Saved</span>}
              {backendOnline === false && <span className="badge badge--critical">Backend offline — cannot save</span>}
            </div>
          </>
        )}
      </div>

      <div className="panel settingssec">
        <SectionHeader eyebrow="Frontend only — not persisted" title="Detection Settings" />
        <p className="settingssec__desc">
          <code>backend.py</code> has no endpoint to receive these values yet. Adjusting them here changes the local UI
          only and does not affect the running detector.
        </p>
        <div className="fieldrow">
          <span className="fieldrow__label">Confidence threshold</span>
          <div className="fieldrow__control">
            <input type="range" min="0.05" max="0.95" step="0.05" value={confThreshold}
              onChange={(e) => setConfThreshold(parseFloat(e.target.value))} />
            <span className="mono">{confThreshold.toFixed(2)}</span>
          </div>
        </div>
        <div className="fieldrow fieldrow--wrap">
          <span className="fieldrow__label">Enabled classes</span>
          <div className="fieldrow__control">
            {MODEL_INFO.classes.map((c) => (
              <label className="toggle" key={c}>
                <input
                  type="checkbox"
                  checked={!!enabledClasses[c]}
                  onChange={(e) => setEnabledClasses((s) => ({ ...s, [c]: e.target.checked }))}
                />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid--2">
        <div className="panel settingssec">
          <SectionHeader eyebrow="Frontend only — not persisted" title="Alert Settings" />
          <ToggleField label="Fire alerts" defaultChecked />
          <ToggleField label="Smoke alerts" defaultChecked />
          <ToggleField label="Helmet alerts" defaultChecked />
        </div>
        <div className="panel settingssec">
          <SectionHeader eyebrow="Frontend only — not persisted" title="Camera Settings" />
          <p className="settingssec__desc">Requires the camera-registry endpoint described on the Cameras page.</p>
        </div>
      </div>

      <div className="grid grid--2">
        <div className="panel settingssec">
          <SectionHeader eyebrow="Read-only" title="Model Settings" />
          <div className="fieldrow"><span className="fieldrow__label">Architecture</span><span className="mono">{MODEL_INFO.architecture}</span></div>
          <div className="fieldrow"><span className="fieldrow__label">Checkpoint path</span><span className="mono">runs/safewatch/train/weights/best.pt</span></div>
        </div>
        <div className="panel settingssec">
          <SectionHeader eyebrow="Read-only" title="System Settings" />
          <div className="fieldrow"><span className="fieldrow__label">Backend URL</span><span className="mono">http://localhost:8000</span></div>
          <div className="fieldrow"><span className="fieldrow__label">Backend status</span><span className={`badge ${backendOnline ? "badge--safe" : "badge--critical"}`}>{backendOnline ? "Online" : "Offline"}</span></div>
        </div>
      </div>
    </div>
  );
}

function ToggleField({ label, defaultChecked }) {
  const [checked, setChecked] = useState(!!defaultChecked);
  return (
    <div className="fieldrow">
      <span className="fieldrow__label">{label}</span>
      <label className="switch">
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        <span className="switch__track"><span className="switch__thumb" /></span>
      </label>
    </div>
  );
}
