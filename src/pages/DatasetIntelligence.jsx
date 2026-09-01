import { SectionHeader } from "../components/Kit.jsx";
import { DATASET_INFO } from "../data/verifiedResults.js";
import "./DatasetIntelligence.css";

const CLASS_COLOR = { fire: "var(--critical)", smoke: "var(--warning)", no_helmet: "var(--info)" };

export default function DatasetIntelligence() {
  const { images, boxes } = DATASET_INFO;
  const maxBox = Math.max(...Object.values(boxes.train));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="panel dsethero">
        <div className="dsethero__badge">Independently Verified</div>
        <h3 className="dsethero__name">{DATASET_INFO.name}</h3>
        <p className="dsethero__desc">
          Built from two genuine, provenance-verified sources — <code>fire_smoke</code> and the <code>Non-Helmet</code>
          class of <code>construction_ppe</code> — after a class-ID contamination fault was found in the project's
          original eight-class dataset. Every image/label pair was independently re-scanned for alignment, class-ID
          validity, and source-filename collisions before use.
        </p>
        <div className="dsethero__classes">
          {DATASET_INFO.classes.map((c) => (
            <span key={c} className="classchip" style={{ borderColor: CLASS_COLOR[c] }}>{c}</span>
          ))}
        </div>
      </div>

      <div className="grid grid--kpi" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <SplitCard label="Train" count={images.train} />
        <SplitCard label="Validation" count={images.val} />
        <SplitCard label="Test" count={images.test} />
      </div>

      <div className="panel">
        <SectionHeader eyebrow="Distribution" title="Box Counts by Class and Split" />
        <div className="dsetchart">
          {["train", "val", "test"].map((split) => (
            <div className="dsetchart__panel" key={split}>
              <div className="dsetchart__title">{split === "val" ? "Validation" : split.charAt(0).toUpperCase() + split.slice(1)}</div>
              {DATASET_INFO.classes.map((c) => (
                <div className="dsetbar" key={c}>
                  <div className="dsetbar__top">
                    <span>{c}</span>
                    <span className="mono">{boxes[split][c].toLocaleString()}</span>
                  </div>
                  <div className="dsetbar__track">
                    <div
                      className="dsetbar__fill"
                      style={{ width: `${(boxes[split][c] / maxBox) * 100}%`, background: CLASS_COLOR[c] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="panel dsetnote">
        Two of the project's originally intended eight classes — <code>zone_intrusion</code> and <code>person_fall</code> —
        have no genuine label source anywhere in the repository, and were excluded rather than approximated. See Model
        Intelligence for the corresponding baseline evaluation against this dataset.
      </div>
    </div>
  );
}

function SplitCard({ label, count }) {
  return (
    <div className="kpi">
      <div className="kpi__body" style={{ width: "100%" }}>
        <div className="kpi__label">{label} Images</div>
        <div className="kpi__value mono">{count.toLocaleString()}</div>
      </div>
    </div>
  );
}
