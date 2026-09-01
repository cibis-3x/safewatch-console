"""Regenerate machine-readable TEST-split metrics for the final Phase-2 checkpoint.

Writes runs/phase2/test_evaluation_metrics/metrics_summary.json so the paper's
test numbers have an artifact behind them instead of only prose.
"""
import json, time
from pathlib import Path
from ultralytics import YOLO

CKPT = "runs/phase2/clean_3class_final-2/best (2).pt"
DATA = "datasets/safewatch_clean/data.yaml"

t0 = time.time()
print(f"[eval] loading {CKPT}", flush=True)
model = YOLO(CKPT)
print(f"[eval] model loaded in {time.time()-t0:.1f}s; names={model.names}", flush=True)

metrics = model.val(
    data=DATA, split="test", device="cpu", imgsz=640, batch=16,
    project="runs/phase2", name="test_evaluation_metrics", exist_ok=True,
    plots=True, verbose=True, save_json=True,
)

box = metrics.box
data_names = metrics.names
ap_class_index = [int(c) for c in box.ap_class_index]

overall = {
    "mAP50": float(box.map50),
    "mAP50-95": float(box.map),
    "precision_mean": float(box.mp),
    "recall_mean": float(box.mr),
    "f1_mean": float(2 * box.mp * box.mr / (box.mp + box.mr + 1e-9)),
}

per_class = {}
for row_idx, cid in enumerate(ap_class_index):
    p = float(box.p[row_idx]); r = float(box.r[row_idx])
    per_class[data_names.get(cid, f"id{cid}")] = {
        "class_id_in_data_yaml": cid,
        "precision": p, "recall": r,
        "f1": 2 * p * r / (p + r + 1e-9),
        "mAP50": float(box.ap50[row_idx]),
        "mAP50-95": float(box.ap[row_idx]),
    }
for cid, cname in data_names.items():
    if cid not in ap_class_index:
        per_class[cname] = {"class_id_in_data_yaml": cid,
                            "note": "no ground-truth instances in the test split"}

try:
    speed = dict(metrics.speed)
except Exception:
    speed = {}

summary = {
    "checkpoint": CKPT, "data_yaml": DATA, "split": "test",
    "device": "cpu", "imgsz": 640, "batch": 16,
    "overall": overall, "per_class": per_class,
    "speed_ms_per_image": speed,
    "checkpoint_names": model.names, "data_yaml_names": data_names,
    "note": ("Final Phase-2 3-class checkpoint evaluated on the held-out TEST split. "
             "Unlike the 8-class baseline, this checkpoint's head and this data.yaml "
             "share the same 3-class schema, so all three classes are validly scored."),
    "wall_clock_s": time.time() - t0,
}

out_dir = Path(metrics.save_dir)
(out_dir / "metrics_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
print("\n=== TEST SUMMARY ===", flush=True)
print(json.dumps(summary, indent=2), flush=True)
print(f"\nSaved to: {out_dir / 'metrics_summary.json'}", flush=True)
