// Small shared "kit" of building blocks reused across pages: KPI cards,
// severity badges, section headers, and a modal. Kept together since each
// is tiny and they're always used in combination.
import "./Kit.css";

export function SeverityBadge({ level }) {
  const map = {
    CRITICAL: "critical",
    HIGH: "critical",
    WARNING: "warning",
    MEDIUM: "warning",
    SAFE: "safe",
    LOW: "safe",
    INFO: "info",
    NEW: "info",
    RESOLVED: "safe",
  };
  const tone = map[level] || "info";
  return <span className={`badge badge--${tone}`}>{level}</span>;
}

export function KpiCard({ icon: Icon, label, value, unit, tone = "neutral", hint }) {
  const isPlaceholder = value === "--" || value === null || value === undefined;
  return (
    <div className="kpi">
      <div className={`kpi__icon kpi__icon--${tone}`}>
        <Icon />
      </div>
      <div className="kpi__body">
        <div className="kpi__label">{label}</div>
        <div className={`kpi__value ${isPlaceholder ? "kpi__value--placeholder" : ""}`}>
          {isPlaceholder ? "--" : value}
          {!isPlaceholder && unit && <span className="kpi__unit">{unit}</span>}
        </div>
        {hint && <div className="kpi__hint">{hint}</div>}
      </div>
    </div>
  );
}

export function SectionHeader({ eyebrow, title, action }) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 className="section-header__title">{title}</h2>
      </div>
      {action && <div className="section-header__action">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3>{title}</h3>
          <button className="modal__close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
