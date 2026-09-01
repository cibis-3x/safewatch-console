import { SectionHeader } from "../components/Kit.jsx";
import {
  MODEL_INFO, BASELINE_OVERALL, BASELINE_PER_CLASS, BASELINE_SPEED,
  IMPROVED_OVERALL, IMPROVED_PER_CLASS, IMPROVED_STATUS,
} from "../data/verifiedResults.js";
import "./ModelIntelligence.css";

const METRIC_LABELS = { precision: "Precision", recall: "Recall", f1: "F1", map50: "mAP@0.5", map5095: "mAP@0.5:0.95" };
const OVERALL_ORDER = ["map50", "map5095", "precision", "recall", "f1"];

function fmt(v) {
  if (v === null || v === undefined) return "TBD";
  return v.toFixed(4);
}

export default function ModelIntelligence() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="panel modelhero">
        <div className="modelhero__badge">Verified Baseline · CPU Evaluation</div>
        <div className="modelhero__grid">
          <HeroStat label="Architecture" value={MODEL_INFO.architecture} />
          <HeroStat label="Task" value={MODEL_INFO.task} />
          <HeroStat label="Phase" value={MODEL_INFO.phase} />
          <HeroStat label="Classes" value={MODEL_INFO.classes.join(" · ")} />
        </div>
      </div>

      <div className="panel">
        <SectionHeader eyebrow="Evaluation" title="Overall Baseline Metrics" />
        <div className="metricrow">
          {OVERALL_ORDER.map((k) => (
            <div className="metricbox" key={k}>
              <div className="metricbox__label">{METRIC_LABELS[k]}</div>
              <div className="metricbox__value mono">{fmt(BASELINE_OVERALL[k])}</div>
            </div>
          ))}
        </div>
        <div className="speedrow">
          <span className="eyebrow">CPU Inference</span>
          <span className="mono">{BASELINE_SPEED.msPerImage} ms/image</span>
          <span className="dot-sep">·</span>
          <span className="mono">{BASELINE_SPEED.fps} FPS</span>
          <span className="dot-sep">·</span>
          <span>{BASELINE_SPEED.device}</span>
        </div>
      </div>

      <div className="panel">
        <SectionHeader eyebrow="Evaluation" title="Per-Class Metrics — Baseline" />
        <div className="table-wrap">
          <table className="mtable">
            <thead>
              <tr>
                <th>Class</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1</th>
                <th>mAP@0.5</th>
                <th>mAP@0.5:0.95</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(BASELINE_PER_CLASS).map(([cls, m]) => (
                <tr key={cls}>
                  <td className="mtable__cls">{cls}</td>
                  <td className="mono">{fmt(m.precision)}</td>
                  <td className="mono">{fmt(m.recall)}</td>
                  <td className="mono">{fmt(m.f1)}</td>
                  <td className="mono">{fmt(m.map50)}</td>
                  <td className="mono">{fmt(m.map5095)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {BASELINE_PER_CLASS.no_helmet.map50 === 0 && (
          <div className="callout">
            The no_helmet row measures zero across every metric. This checkpoint originates from the project's earlier,
            contaminated eight-class training setup — see the Dataset Intelligence page for the full forensic finding.
            We treat this as a real, valid measurement rather than a data-mismatch artifact, but the checkpoint was never
            confirmed to be trained on a correctly labeled no_helmet class.
          </div>
        )}
      </div>

      <div className="panel">
        <SectionHeader
          eyebrow="Phase 2"
          title="Baseline vs Improved"
          action={<span className="badge badge--warning">{IMPROVED_STATUS}</span>}
        />
        <p className="modelintel__note">
          A new YOLOv9s detector is training on the SafeWatch Clean dataset using an NVIDIA Tesla T4 GPU on Google Colab.
          Results below will populate automatically once training completes — no improved-model numbers are shown until
          they are real, measured values.
        </p>
        <div className="table-wrap">
          <table className="mtable">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Baseline</th>
                <th>Improved (YOLOv9s)</th>
              </tr>
            </thead>
            <tbody>
              {OVERALL_ORDER.map((k) => (
                <tr key={k}>
                  <td className="mtable__cls">{METRIC_LABELS[k]}</td>
                  <td className="mono">{fmt(BASELINE_OVERALL[k])}</td>
                  <td className="mono tbd-cell">{fmt(IMPROVED_OVERALL?.[k])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function HeroStat({ label, value }) {
  return (
    <div className="herostat">
      <div className="herostat__label">{label}</div>
      <div className="herostat__value">{value}</div>
    </div>
  );
}
