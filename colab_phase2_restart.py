# SafeWatch Phase 2 -- Colab restart procedure after GPU/runtime loss around epoch 33.
#
# This file is NOT meant to be run locally -- it's a reference copy of the
# cells to paste into your Colab notebook, one cell per "# --- CELL N ---"
# block below. It does not execute anything on its own and does not touch
# any file in this local repo.
#
# Sequence:
#   Cell 1 -- mount Drive, confirm GPU
#   Cell 2 -- INSPECTION ONLY: check /content for the dataset, search all of
#             Drive for best.pt/last.pt. Prints findings, changes nothing.
#   Cell 3 -- copy the clean dataset to a persistent Drive path (skips if the
#             destination already exists -- never overwrites)
#   Cell 4 -- training call. DO NOT RUN until you've read Cell 2's output and
#             set RESUME_FROM accordingly. exist_ok=False so it refuses to
#             silently overwrite a previous experiment at the same path.

# --- CELL 1: mount Drive + confirm GPU ---
from google.colab import drive
drive.mount('/content/drive')

import subprocess
print(subprocess.run(['nvidia-smi'], capture_output=True, text=True).stdout)


# --- CELL 2: inspection only -- dataset in /content, checkpoint search in Drive ---
from pathlib import Path

print("=== /content dataset check ===")
content_dataset = Path('/content/safewatch_clean')  # adjust if you uploaded it elsewhere
if content_dataset.exists():
    print(f"FOUND: {content_dataset}")
    for split in ['train', 'val', 'test']:
        img_dir = content_dataset / 'images' / split
        n = len(list(img_dir.glob('*.jpg'))) if img_dir.exists() else 0
        print(f"  {split}: {n} images")
else:
    print(f"NOT FOUND at {content_dataset} -- check the actual path you uploaded/extracted to before continuing.")

print("\n=== Checkpoint search across all of Google Drive ===")
drive_root = Path('/content/drive/MyDrive')
found = []
for pattern in ['best.pt', 'last.pt']:
    for p in drive_root.rglob(pattern):
        found.append(p)
        size_mb = p.stat().st_size / 1e6
        print(f"  FOUND: {p}  ({size_mb:.1f} MB)")
        run_dir = p.parent.parent  # .../<run>/weights/best.pt -> .../<run>
        results_csv = run_dir / 'results.csv'
        args_yaml = run_dir / 'args.yaml'
        if results_csv.exists():
            last_line = results_csv.read_text().strip().splitlines()[-1]
            epoch = last_line.split(',')[0].strip()
            print(f"    last logged epoch: {epoch}  (from {results_csv})")
        else:
            print(f"    no results.csv next to it -- epoch unknown")
        print(f"    intact run folder (args.yaml present, true resume possible): {args_yaml.exists()}")

if not found:
    print("  No best.pt or last.pt found anywhere in Drive.")
    print("  -> Confirmed: nothing to resume from. Training restarts from yolov9s.pt.")
else:
    print(f"\n  {len(found)} checkpoint(s) found above. Do NOT overwrite them.")
    print("  Use one of these paths (and whether its run folder is intact) to set RESUME_FROM in Cell 4.")


# --- CELL 3: copy the clean dataset to a persistent Drive location (non-destructive) ---
import shutil
from pathlib import Path

src = Path('/content/safewatch_clean')  # match whatever Cell 2 actually found
dst = Path('/content/drive/MyDrive/SafeWatch/datasets/safewatch_clean')

if not src.exists():
    print(f"ABORT: source dataset not found at {src}. Fix the path before copying.")
elif dst.exists():
    print(f"Destination already exists at {dst} -- not touching it. "
          f"Delete it yourself first if you deliberately want a fresh copy.")
else:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dst)
    print(f"Copied {src} -> {dst}")


# --- CELL 4: training -- DO NOT RUN until Cell 2's output has been reviewed ---
from ultralytics import YOLO

DRIVE_ROOT = "/content/drive/MyDrive/SafeWatch"
DATA_YAML  = f"{DRIVE_ROOT}/datasets/safewatch_clean/data.yaml"
PROJECT    = f"{DRIVE_ROOT}/runs/phase2"
NAME       = "clean_3class"

# Set this from Cell 2's actual findings before running this cell:
#   None                          -> no checkpoint anywhere in Drive; start fresh from yolov9s.pt
#   "<path>/weights/last.pt"      -> found INSIDE an intact run folder (args.yaml present)
#                                     -> true resume, training continues from the exact epoch/optimizer state
#   "<path>/weights/best.pt"      -> found but NOT in an intact run folder (args.yaml missing)
#                                     -> loaded as starting weights only; epoch count restarts at 0,
#                                        this is NOT a true resume, just a warm start
RESUME_FROM = None  # <-- fill in manually from Cell 2's output

if RESUME_FROM:
    model = YOLO(RESUME_FROM)
    is_true_resume = Path(RESUME_FROM).parent.parent.joinpath("args.yaml").exists()
    train_kwargs = dict(resume=True) if is_true_resume else dict()
    print(f"Loading checkpoint: {RESUME_FROM}")
    print("Mode: TRUE RESUME (epoch/optimizer state restored)" if is_true_resume
          else "Mode: WARM START ONLY (weights only, epoch count restarts at 0)")
else:
    model = YOLO("yolov9s.pt")
    train_kwargs = dict()
    print("No usable checkpoint found -- starting fresh from yolov9s.pt")

# Hyperparameters below match what you specified, plus the optimizer/LR/geometric
# augmentation defaults already established in this project's train.py (AdamW,
# lr0/lrf/momentum/weight_decay/warmup_epochs, degrees/translate/scale/fliplr/hsv)
# -- carried over for consistency with the methodology already written up, not
# something new. Adjust if you want to deviate from that.
results = model.train(
    data=DATA_YAML,
    epochs=100,
    imgsz=640,
    batch=16,
    device=0,
    workers=2,
    project=PROJECT,
    name=NAME,
    exist_ok=False,        # refuses to silently overwrite an existing run at this path
    optimizer="AdamW",
    lr0=0.01,
    lrf=0.01,
    momentum=0.937,
    weight_decay=0.0005,
    warmup_epochs=3,
    mosaic=1.0,
    mixup=0.15,
    copy_paste=0.1,
    degrees=10.0,
    translate=0.1,
    scale=0.5,
    fliplr=0.5,
    hsv_h=0.015,
    hsv_s=0.7,
    hsv_v=0.4,
    plots=True,
    save=True,
    save_period=10,
    verbose=True,
    **train_kwargs,
)
