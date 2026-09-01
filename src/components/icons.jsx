// Minimal, consistent inline icon set (1.75px stroke, 20x20 viewbox).
// Kept dependency-free on purpose -- no icon package installed.
const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const IconOverview = (p) => (
  <svg {...base} {...p}><rect x="2.5" y="2.5" width="6" height="6" rx="1.2"/><rect x="11.5" y="2.5" width="6" height="9" rx="1.2"/><rect x="2.5" y="11" width="6" height="6.5" rx="1.2"/><rect x="11.5" y="14" width="6" height="3.5" rx="1.2"/></svg>
);
export const IconLive = (p) => (
  <svg {...base} {...p}><rect x="2.5" y="4.5" width="11" height="9" rx="1.4"/><path d="M13.5 8.2 17.3 5.8v6.4l-3.8-2.4"/><circle cx="8" cy="9" r="1.6"/></svg>
);
export const IconIncidents = (p) => (
  <svg {...base} {...p}><path d="M10 2.6 17.5 16H2.5L10 2.6Z"/><path d="M10 8.2v3.3"/><circle cx="10" cy="13.7" r="0.9" fill="currentColor" stroke="none"/></svg>
);
export const IconAnalytics = (p) => (
  <svg {...base} {...p}><path d="M3 17V8.5"/><path d="M8.5 17V3"/><path d="M14 17v-6.5"/><path d="M2.5 17h15"/></svg>
);
export const IconModel = (p) => (
  <svg {...base} {...p}><rect x="6" y="6" width="8" height="8" rx="1.4"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M15.5 4.5l-1.4 1.4M5.9 14.1l-1.4 1.4"/></svg>
);
export const IconDataset = (p) => (
  <svg {...base} {...p}><ellipse cx="10" cy="4.6" rx="6.5" ry="2.2"/><path d="M3.5 4.6v10.8c0 1.2 2.9 2.2 6.5 2.2s6.5-1 6.5-2.2V4.6"/><path d="M3.5 9.8c0 1.2 2.9 2.2 6.5 2.2s6.5-1 6.5-2.2"/></svg>
);
export const IconCamera = (p) => (
  <svg {...base} {...p}><rect x="2.5" y="6" width="10.5" height="8.5" rx="1.6"/><path d="M13 8.6 17.5 6v8l-4.5-2.6"/><circle cx="7.75" cy="10.25" r="2"/></svg>
);
export const IconSettings = (p) => (
  <svg {...base} {...p}><circle cx="10" cy="10" r="2.6"/><path d="M10 2.8v2M10 15.2v2M17.2 10h-2M4.8 10h-2M15.2 4.8l-1.4 1.4M6.2 13.8l-1.4 1.4M15.2 15.2l-1.4-1.4M6.2 6.2 4.8 4.8"/></svg>
);
export const IconBell = (p) => (
  <svg {...base} {...p}><path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8Z"/><path d="M8.2 15.8a1.9 1.9 0 0 0 3.6 0"/></svg>
);
export const IconSearch = (p) => (
  <svg {...base} {...p}><circle cx="8.8" cy="8.8" r="5.3"/><path d="M17 17l-3.8-3.8"/></svg>
);
export const IconChevronDown = (p) => (
  <svg {...base} {...p}><path d="M4.5 7.2 10 12.8l5.5-5.6"/></svg>
);
export const IconChevronLeft = (p) => (
  <svg {...base} {...p}><path d="M12.5 3.5 6 10l6.5 6.5"/></svg>
);
export const IconPlay = (p) => (
  <svg {...base} {...p}><path d="M6 4.2v11.6l9-5.8-9-5.8Z"/></svg>
);
export const IconStop = (p) => (
  <svg {...base} {...p}><rect x="5" y="5" width="10" height="10" rx="1.6"/></svg>
);
export const IconPause = (p) => (
  <svg {...base} {...p}><rect x="5.5" y="4.5" width="3" height="11" rx="0.8"/><rect x="11.5" y="4.5" width="3" height="11" rx="0.8"/></svg>
);
export const IconSnapshot = (p) => (
  <svg {...base} {...p}><rect x="2.5" y="5.5" width="15" height="10.5" rx="1.6"/><path d="M7 5.5 8.3 3.5h3.4L13 5.5"/><circle cx="10" cy="10.7" r="2.6"/></svg>
);
export const IconExpand = (p) => (
  <svg {...base} {...p}><path d="M7.5 2.5h-5v5M12.5 2.5h5v5M7.5 17.5h-5v-5M12.5 17.5h5v-5"/></svg>
);
export const IconUpload = (p) => (
  <svg {...base} {...p}><path d="M10 13V3.5M6.2 7.3 10 3.5l3.8 3.8"/><path d="M3.5 13.5v2a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-2"/></svg>
);
export const IconFilm = (p) => (
  <svg {...base} {...p}><rect x="2.5" y="3.5" width="15" height="13" rx="1.4"/><path d="M6.5 3.5v13M13.5 3.5v13M2.5 8h4M13.5 8h4M2.5 13h4M13.5 13h4"/></svg>
);
export const IconAlertTriangle = (p) => (
  <svg {...base} {...p}><path d="M10 3 17.5 16.5h-15L10 3Z"/><path d="M10 8.4v3.3"/><circle cx="10" cy="14" r="0.9" fill="currentColor" stroke="none"/></svg>
);
export const IconCheck = (p) => (
  <svg {...base} {...p}><path d="M4 10.5 8 14.5 16 5.5"/></svg>
);
export const IconFire = (p) => (
  <svg {...base} {...p}><path d="M10 2.5c1.2 2.3-.6 3.3.5 5 1-1 1.3-1.8 1.3-1.8 1.6 1.6 2.7 3.6 2.7 5.6a4.5 4.5 0 0 1-9 0c0-1.4.6-2.3 1-3.1.5.9 1.4 1.3 1.4 1.3-.7-3-.1-5 2.1-7Z"/></svg>
);
export const IconSmoke = (p) => (
  <svg {...base} {...p}><path d="M5 16c1-1 .5-2-.3-2.8C3.5 12 3.7 10.6 5 10c1.6-.7 1.7-2 1-3 1.6 0 2.6 1.2 2.3 2.6 1.4-.3 2.7.6 2.7 2 0 1-.6 1.6-1.3 2 .9.2 1.6 1 1.6 2"/></svg>
);
export const IconHelmet = (p) => (
  <svg {...base} {...p}><path d="M3 14.5a7 6 0 0 1 14 0"/><path d="M3 14.5h14v1.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1.2Z"/><path d="M10 5.5v3"/></svg>
);
export const IconPulse = (p) => (
  <svg {...base} {...p}><path d="M2.5 10h3l1.5-4 3 8 1.8-4.8 1.2 2.8h4"/></svg>
);
export const IconFilter = (p) => (
  <svg {...base} {...p}><path d="M3 4h14l-5.5 6.3v5.2L8.5 17v-6.7L3 4Z"/></svg>
);
export const IconX = (p) => (
  <svg {...base} {...p}><path d="M5 5l10 10M15 5 5 15"/></svg>
);
export const IconInfo = (p) => (
  <svg {...base} {...p}><circle cx="10" cy="10" r="7"/><path d="M10 9v5"/><circle cx="10" cy="6.6" r="0.9" fill="currentColor" stroke="none"/></svg>
);
export const IconUser = (p) => (
  <svg {...base} {...p}><circle cx="10" cy="7" r="3"/><path d="M3.5 17c1-3.5 4-5 6.5-5s5.5 1.5 6.5 5"/></svg>
);
export const IconPlus = (p) => (
  <svg {...base} {...p}><path d="M10 4v12M4 10h12"/></svg>
);
