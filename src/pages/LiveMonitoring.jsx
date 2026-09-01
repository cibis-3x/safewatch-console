import { useEffect, useRef, useState } from "react";
import { openDetectionSocket } from "../api/client.js";
import { SeverityBadge } from "../components/Kit.jsx";
import { EmptyState } from "../components/States.jsx";
import {
  IconPlay, IconStop, IconPause, IconSnapshot, IconExpand,
  IconUpload, IconFilm, IconPulse, IconAlertTriangle,
} from "../components/icons.jsx";
import "./LiveMonitoring.css";

const TIER_TONE = { CRITICAL: "critical", HIGH: "critical", MEDIUM: "warning", LOW: "safe", SAFE: "safe" };

export default function LiveMonitoring({ backendOnline }) {
  const [source, setSource] = useState("0");
  const [status, setStatus] = useState("idle"); // idle | connecting | live | error
  const [frame, setFrame] = useState(null);
  const [uhps, setUhps] = useState(0);
  const [tier, setTier] = useState("SAFE");
  const [fps, setFps] = useState(0);
  const [detections, setDetections] = useState([]);
  const [events, setEvents] = useState([]);
  const [errorMsg, setErrorMsg] = useState(null);

  const wsRef = useRef(null);
  const imgRef = useRef(null);
  const feedRef = useRef(null);

  useEffect(() => () => wsRef.current?.close(), []);

  function start() {
    setErrorMsg(null);
    setStatus("connecting");
    const ws = openDetectionSocket(source);
    wsRef.current = ws;

    ws.onopen = () => setStatus("live");
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.error) { setErrorMsg(data.error); stop(); return; }
      if (data.frame) setFrame(`data:image/jpeg;base64,${data.frame}`);
      if (data.uhps !== undefined) setUhps(data.uhps);
      if (data.tier) setTier(data.tier);
      if (data.fps) setFps(data.fps);
      if (data.detections) setDetections(data.detections);
      if (data.incident) setEvents((prev) => [{ ...data.incident, _key: Date.now() + Math.random() }, ...prev].slice(0, 40));
    };
    ws.onerror = () => setErrorMsg("WebSocket connection error.");
    ws.onclose = () => setStatus((s) => (s === "live" || s === "connecting" ? "idle" : s));
  }

  function stop() {
    wsRef.current?.close();
    wsRef.current = null;
    setStatus("idle");
    setFrame(null);
    setUhps(0);
    setTier("SAFE");
    setFps(0);
    setDetections([]);
  }

  function snapshot() {
    if (!imgRef.current) return;
    const img = imgRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const link = document.createElement("a");
    link.download = `safewatch-snapshot-${Date.now()}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.92);
    link.click();
  }

  function toggleFullscreen() {
    if (!feedRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else feedRef.current.requestFullscreen?.();
  }

  const isLive = status === "live";

  return (
    <div className="grid grid--live">
      <div className="panel livepanel">
        <div className="livepanel__header">
          <div className="livepanel__headerleft">
            <span className={`livedot livedot--${isLive ? "live" : status === "connecting" ? "connecting" : "idle"}`} />
            <span className="livepanel__headertext">
              {isLive ? "LIVE" : status === "connecting" ? "CONNECTING" : "NO ACTIVE SESSION"}
            </span>
            {isLive && <span className="mono livepanel__fps">{fps.toFixed(1)} FPS</span>}
          </div>
          <SeverityBadge level={tier} />
        </div>

        <div className="feed" ref={feedRef}>
          {frame ? (
            <img ref={imgRef} src={frame} alt="Live detection feed" className="feed__img" />
          ) : (
            <EmptyState
              icon={IconPulse}
              title={backendOnline === false ? "Detection engine unavailable" : "No camera connection detected"}
              hint={backendOnline === false
                ? "The SafeWatch backend at localhost:8000 is unreachable. Start backend.py and retry."
                : "Enter a camera source and press Start to begin streaming detections."}
            />
          )}
          {errorMsg && <div className="feed__error"><IconAlertTriangle width={14} height={14} /> {errorMsg}</div>}
        </div>

        <div className="controls">
          <div className="controls__group">
            <label className="controls__label" htmlFor="cam-source">Source</label>
            <input
              id="cam-source"
              className="controls__input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="0 = webcam"
              disabled={isLive}
            />
          </div>
          <div className="controls__group controls__group--buttons">
            {!isLive ? (
              <button className="btn btn--primary" onClick={start} disabled={backendOnline === false}>
                <IconPlay width={14} height={14} /> Start
              </button>
            ) : (
              <button className="btn btn--danger" onClick={stop}>
                <IconStop width={14} height={14} /> Stop
              </button>
            )}
            <button className="btn btn--ghost" disabled title="Pause requires backend support — not yet implemented in backend.py">
              <IconPause width={14} height={14} /> Pause
            </button>
            <button className="btn btn--ghost" onClick={snapshot} disabled={!frame}>
              <IconSnapshot width={14} height={14} /> Snapshot
            </button>
            <button className="btn btn--ghost" onClick={toggleFullscreen} disabled={!frame}>
              <IconExpand width={14} height={14} /> Fullscreen
            </button>
          </div>
          <div className="controls__group controls__group--buttons">
            <button className="btn btn--ghost" disabled title="Upload endpoint not yet implemented in backend.py">
              <IconUpload width={14} height={14} /> Upload Image
            </button>
            <button className="btn btn--ghost" disabled title="Upload endpoint not yet implemented in backend.py">
              <IconFilm width={14} height={14} /> Upload Video
            </button>
          </div>
        </div>

        <div className="livemetrics">
          <div className="livemetrics__uhps">
            <div className="livemetrics__label">Unified Hazard Priority Score</div>
            <div className={`livemetrics__value livemetrics__value--${TIER_TONE[tier] || "safe"}`}>{uhps.toFixed(1)}</div>
          </div>
          <div className="detections">
            <div className="livemetrics__label">Active Detections</div>
            {detections.length === 0 ? (
              <div className="detections__empty">No objects currently detected</div>
            ) : (
              <div className="detections__list">
                {detections.map((d, i) => (
                  <div className="detchip" key={i}>
                    <span className="detchip__class">{d.class}</span>
                    <span className="detchip__conf mono">{(d.conf * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="panel eventspanel">
        <div className="eventspanel__header">
          <span>Live Detection Events</span>
          <span className="eyebrow">{events.length} this session</span>
        </div>
        <div className="eventspanel__body">
          {events.length === 0 ? (
            <EmptyState title="No events yet" hint="High-severity detections will appear here as they're logged." />
          ) : (
            events.map((ev) => (
              <div className="liveevent" key={ev._key}>
                <div className="liveevent__top">
                  <SeverityBadge level={ev.tier} />
                  <span className="mono liveevent__time">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="liveevent__title">{(ev.hazards || []).join(", ") || "Hazard detected"}</div>
                <div className="liveevent__meta">UHPS {Number(ev.uhps).toFixed(1)} · Source {source}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
