"""
SafeWatch — Clean 3-Class Dataset Builder
==========================================
Builds datasets/safewatch_clean/ (fire, smoke, no_helmet) from ONLY the
genuine, correctly-labeled source classes:

    datasets/raw/fire_smoke        native 0=fire, 1=smoke        -> kept as-is
    datasets/raw/construction_ppe  native id 2 = "Non-Helmet"     -> kept, remapped to id 2 (no_helmet)
                                    all other construction_ppe classes DROPPED
                                    (Gloves, Helmet, Person, Shoes, Vest, bare-arms)

Does NOT read or write datasets/safewatch/ or runs/safewatch/train/weights/best.pt.
Refuses to run if datasets/safewatch_clean/ already exists and is non-empty.
Refuses to overwrite any individual file.

Usage:
    python build_safewatch_clean.py
"""

import shutil
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent
RAW = REPO_ROOT / "datasets" / "raw"
OUT = REPO_ROOT / "datasets" / "safewatch_clean"

FIRE_SMOKE_DIR = RAW / "fire_smoke"
CONSTRUCTION_PPE_DIR = RAW / "construction_ppe"

# source split folder name -> target split folder name
SPLIT_MAP = {"train": "train", "valid": "val", "test": "test"}

# native class id -> target SafeWatch-clean class id (only listed ids are kept)
FIRE_SMOKE_ID_MAP = {0: 0, 1: 1}          # fire -> 0, smoke -> 1
CONSTRUCTION_PPE_ID_MAP = {2: 2}          # Non-Helmet -> no_helmet (2); everything else dropped

FIRE_SMOKE_PREFIX = "fs_"
CONSTRUCTION_PPE_PREFIX = "cppe_"

TARGET_NAMES = {0: "fire", 1: "smoke", 2: "no_helmet"}


def check_preconditions():
    if OUT.exists() and any(OUT.iterdir()):
        sys.exit(f"ERROR: {OUT} already exists and is non-empty. Refusing to overwrite. Aborting.")
    if not FIRE_SMOKE_DIR.exists():
        sys.exit(f"ERROR: source not found: {FIRE_SMOKE_DIR}")
    if not CONSTRUCTION_PPE_DIR.exists():
        sys.exit(f"ERROR: source not found: {CONSTRUCTION_PPE_DIR}")


def remap_label_lines(src_txt: Path, id_map: dict) -> list:
    """Read a YOLO label file, keep only lines whose class id is in id_map, remap ids."""
    if not src_txt.exists():
        return []
    kept = []
    for line in src_txt.read_text(encoding="utf-8", errors="ignore").splitlines():
        parts = line.split()
        if not parts:
            continue
        try:
            cid = int(parts[0])
        except ValueError:
            continue
        if cid in id_map:
            kept.append(" ".join([str(id_map[cid])] + parts[1:]))
    return kept


def process_source(source_dir: Path, prefix: str, id_map: dict, stats: dict):
    for src_split, dst_split in SPLIT_MAP.items():
        img_src_dir = source_dir / src_split / "images"
        lbl_src_dir = source_dir / src_split / "labels"
        if not img_src_dir.exists():
            continue

        img_dst_dir = OUT / "images" / dst_split
        lbl_dst_dir = OUT / "labels" / dst_split
        img_dst_dir.mkdir(parents=True, exist_ok=True)
        lbl_dst_dir.mkdir(parents=True, exist_ok=True)

        split_stats = stats.setdefault(dst_split, {"images": 0, "boxes": {}})

        for img_file in sorted(img_src_dir.glob("*.jpg")):
            new_stem = prefix + img_file.stem
            dst_img = img_dst_dir / (new_stem + img_file.suffix)
            if dst_img.exists():
                sys.exit(f"ERROR: refusing to overwrite existing file {dst_img}")
            shutil.copy2(img_file, dst_img)

            src_txt = lbl_src_dir / (img_file.stem + ".txt")
            kept_lines = remap_label_lines(src_txt, id_map)

            dst_txt = lbl_dst_dir / (new_stem + ".txt")
            if dst_txt.exists():
                sys.exit(f"ERROR: refusing to overwrite existing file {dst_txt}")
            text = ("\n".join(kept_lines) + "\n") if kept_lines else ""
            dst_txt.write_text(text, encoding="utf-8")

            split_stats["images"] += 1
            for line in kept_lines:
                cid = int(line.split()[0])
                split_stats["boxes"][cid] = split_stats["boxes"].get(cid, 0) + 1


def write_data_yaml():
    yaml_path = OUT / "data.yaml"
    if yaml_path.exists():
        sys.exit(f"ERROR: refusing to overwrite existing file {yaml_path}")
    content = (
        "train: images/train\n"
        "val: images/val\n"
        "test: images/test\n"
        "nc: 3\n"
        "names:\n"
        "  0: fire\n"
        "  1: smoke\n"
        "  2: no_helmet\n"
    )
    yaml_path.write_text(content, encoding="utf-8")


def main():
    check_preconditions()
    stats = {}

    print("Processing datasets/raw/fire_smoke ...")
    process_source(FIRE_SMOKE_DIR, FIRE_SMOKE_PREFIX, FIRE_SMOKE_ID_MAP, stats)

    print("Processing datasets/raw/construction_ppe (Non-Helmet only) ...")
    process_source(CONSTRUCTION_PPE_DIR, CONSTRUCTION_PPE_PREFIX, CONSTRUCTION_PPE_ID_MAP, stats)

    write_data_yaml()

    print("\n=== BUILD COMPLETE: datasets/safewatch_clean/ ===")
    for split in ["train", "val", "test"]:
        s = stats.get(split, {"images": 0, "boxes": {}})
        print(f"\n{split}: {s['images']} images")
        for cid, name in TARGET_NAMES.items():
            print(f"  {name}: {s['boxes'].get(cid, 0)} boxes")


if __name__ == "__main__":
    main()
