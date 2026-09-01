import { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import { fetchHealth } from "./api/client.js";

import Overview from "./pages/Overview.jsx";
import LiveMonitoring from "./pages/LiveMonitoring.jsx";
import Incidents from "./pages/Incidents.jsx";
import Analytics from "./pages/Analytics.jsx";
import ModelIntelligence from "./pages/ModelIntelligence.jsx";
import DatasetIntelligence from "./pages/DatasetIntelligence.jsx";
import Cameras from "./pages/Cameras.jsx";
import Settings from "./pages/Settings.jsx";

const PAGE_META = {
  "/": { title: "Safety Operations Center", subtitle: "Live overview of monitored construction sites" },
  "/live": { title: "Live Monitoring", subtitle: "Real-time hazard detection feed" },
  "/incidents": { title: "Incident Center", subtitle: "Detected safety events and their status" },
  "/analytics": { title: "Analytics", subtitle: "Detection trends and hazard distribution" },
  "/model": { title: "Model Intelligence", subtitle: "Detector architecture and verified benchmark results" },
  "/dataset": { title: "Dataset Intelligence", subtitle: "SafeWatch Clean — verified training dataset" },
  "/cameras": { title: "Cameras", subtitle: "Camera source configuration" },
  "/settings": { title: "Settings", subtitle: "Detection, alert, and system configuration" },
};

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null); // null = checking
  const location = useLocation();
  const meta = PAGE_META[location.pathname] || { title: "SafeWatch" };

  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        await fetchHealth();
        if (!cancelled) setBackendOnline(true);
      } catch {
        if (!cancelled) setBackendOnline(false);
      }
    }
    check();
    const id = setInterval(check, 15000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  return (
    <div className="shell">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} backendOnline={!!backendOnline} />
      <div className="shell__main">
        <Topbar title={meta.title} subtitle={meta.subtitle} backendOnline={!!backendOnline} />
        <main className="shell__content page-enter" key={location.pathname}>
          <Routes>
            <Route path="/" element={<Overview backendOnline={backendOnline} />} />
            <Route path="/live" element={<LiveMonitoring backendOnline={backendOnline} />} />
            <Route path="/incidents" element={<Incidents backendOnline={backendOnline} />} />
            <Route path="/analytics" element={<Analytics backendOnline={backendOnline} />} />
            <Route path="/model" element={<ModelIntelligence />} />
            <Route path="/dataset" element={<DatasetIntelligence />} />
            <Route path="/cameras" element={<Cameras />} />
            <Route path="/settings" element={<Settings backendOnline={backendOnline} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
