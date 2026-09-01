import { IconAlertTriangle, IconInfo } from "./icons.jsx";
import "./States.css";

export function EmptyState({ icon: Icon = IconInfo, title, hint }) {
  return (
    <div className="state state--empty">
      <Icon className="state__icon" />
      <div className="state__title">{title}</div>
      {hint && <div className="state__hint">{hint}</div>}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", hint, onRetry }) {
  return (
    <div className="state state--error">
      <IconAlertTriangle className="state__icon" />
      <div className="state__title">{title}</div>
      {hint && <div className="state__hint">{hint}</div>}
      {onRetry && (
        <button className="btn btn--ghost state__retry" onClick={onRetry}>Retry</button>
      )}
    </div>
  );
}

export function OfflineState({ title = "Not connected", hint }) {
  return (
    <div className="state state--offline">
      <span className="state__dot" />
      <div className="state__title">{title}</div>
      {hint && <div className="state__hint">{hint}</div>}
    </div>
  );
}

export function SkeletonBlock({ height = 16, width = "100%", style }) {
  return <div className="skeleton" style={{ height, width, ...style }} />;
}

export function SkeletonRows({ rows = 4 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} height={14} width={`${88 - i * 6}%`} />
      ))}
    </div>
  );
}
