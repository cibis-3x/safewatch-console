import json
from pathlib import Path
from ultralytics import YOLO

CKPT = "runs/safewatch/train/weights/best.pt"
DATA = "datasets/safewatch_clean/data.yaml"

model = YOLO(CKPT)
metrics = model.val(
    data=DATA,
    device="cpu",
    imgsz=640,
    batch=16,
    project="runs/phase2",
    name="baseline_clean",
    exist_ok=False,
    plots=True,
    verbose=True,
    save_json=True,
)

box = metrics.box
model_names = model.names  # full 8-class names baked into the checkpoint
data_names = metrics.names  # names dict resolved from data.yaml (3-class)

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
    cls_name = data_names.get(cid, f"id{cid}")
    p = float(box.p[row_idx])
    r = float(box.r[row_idx])
    ap50 = float(box.ap50[row_idx])
    ap5095 = float(box.ap[row_idx])
    f1 = 2 * p * r / (p + r + 1e-9)
    per_class[cls_name] = {
        "class_id_in_data_yaml": cid,
        "precision": p,
        "recall": r,
        "f1": f1,
        "mAP50": ap50,
        "mAP50-95": ap5095,
    }

# classes defined in data.yaml but with zero support (no GT instances) won't appear
# in ap_class_index at all -- record them explicitly as "no data"
for cid, cname in data_names.items():
    if cid not in ap_class_index:
        per_class[cname] = {
            "class_id_in_data_yaml": cid,
            "note": "no ground-truth instances of this class in the val split -- metrics not computable",
        }

try:
    speed = dict(metrics.speed)
except Exception:
    speed = {}

summary = {
    "checkpoint": CKPT,
    "data_yaml": DATA,
    "device": "cpu",
    "imgsz": 640,
    "batch": 16,
    "overall": overall,
    "per_class": per_class,
    "speed_ms_per_image": speed,
    "model_names_full_8class": model_names,
    "data_yaml_names": data_names,
    "known_caveat": (
        "model.names id 2 = 'zone_intrusion' (the checkpoint's own trained head), "
        "but data.yaml id 2 = 'no_helmet'. ids 0 (fire) and 1 (smoke) are correctly "
        "aligned between the checkpoint and this data.yaml; id 2 is NOT -- any 'no_helmet' "
        "result below is scoring the checkpoint's zone_intrusion output head against "
        "no_helmet ground truth and should be treated as invalid, not as a real no_helmet score."
    ),
}

out_dir = Path(metrics.save_dir)
summary_path = out_dir / "metrics_summary.json"
summary_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")

print("\n=== SUMMARY ===")
print(json.dumps(summary, indent=2))
print(f"\nSaved structured summary to: {summary_path}")
print(f"Save dir: {out_dir}")
