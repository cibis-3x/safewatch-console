import { useState } from "react";
import { SectionHeader } from "../components/Kit.jsx";
import { IconCamera, IconPlus } from "../components/icons.jsx";
import "./Cameras.css";

// backend.py has no camera-registry endpoint -- a "source" string is supplied
// ad hoc when a Live Monitoring session starts. These entries are clearly
// labeled local configuration, not live connected cameras.
const DEMO_CAMERAS = [
  { id: "0", name: "Camera 01", location: "Webcam / Default Source", source: "0" },
];

export default function Cameras() {
  const [cameras] = useState(DEMO_CAMERAS);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <SectionHeader
        eyebrow="Camera Management"
        title="Configured Sources"
        action={<button className="btn btn--ghost" disabled title="Camera registry requires backend support — not yet implemented"><IconPlus width={14} height={14} /> Add Camera</button>}
      />

      <div className="panel notice">
        <strong>Configuration only.</strong> <code>backend.py</code> does not persist a camera registry — it accepts any
        source string (webcam index or stream path) at the moment a Live Monitoring session starts. The entries below
        are local UI configuration, not live connection status, and are clearly marked as such.
      </div>

      <div className="cameragrid">
        {cameras.map((cam) => (
          <div className="cameracard panel" key={cam.id}>
            <div className="cameracard__preview">
              <IconCamera width={22} height={22} />
            </div>
            <div className="cameracard__body">
              <div className="cameracard__name">{cam.name}</div>
              <div className="cameracard__loc">{cam.location}</div>
              <div className="cameracard__row">
                <span className="eyebrow">Source</span>
                <span className="mono">{cam.source}</span>
              </div>
              <div className="cameracard__row">
                <span className="eyebrow">Status</span>
                <span className="badge badge--info">Configured — not connected</span>
              </div>
            </div>
          </div>
        ))}

        <div className="cameracard cameracard--add panel">
          <IconPlus width={20} height={20} />
          <div className="cameracard__addtext">Add a camera source</div>
          <div className="cameracard__addhint">Requires a camera-registry endpoint in backend.py</div>
        </div>
      </div>
    </div>
  );
}
