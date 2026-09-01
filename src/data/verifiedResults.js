// Static, verified figures from the SafeWatch Phase-2 dataset-forensics and
// baseline-evaluation work. Every number here was produced by an actual
// dataset scan or an actual CPU evaluation run of runs/safewatch/train/weights/best.pt
// against datasets/safewatch_clean/ -- none of it is fetched from a live API
// (no such API exists in backend.py for this data) and none of it is invented.
// The improved-model fields are intentionally left null/"pending" until real
// training output is supplied -- do not fill them with placeholder numbers.

export const MODEL_INFO = {
  architecture: "YOLOv9s",
  task: "Object Detection",
  phase: "Phase 2",
  classes: ["fire", "smoke", "no_helmet"],
};

export const BASELINE_OVERALL = {
  map50: 0.3466,
  map5095: 0.1303,
  precision: 0.3968,
  recall: 0.3824,
  f1: 0.3895,
};

export const BASELINE_PER_CLASS = {
  fire: { precision: 0.7863, recall: 0.8071, f1: 0.7965, map50: 0.7396, map5095: 0.3011 },
  smoke: { precision: 0.404, recall: 0.3402, f1: 0.3694, map50: 0.3001, map5095: 0.0898 },
  no_helmet: { precision: 0, recall: 0, f1: 0, map50: 0, map5095: 0 },
};

export const BASELINE_SPEED = {
  msPerImage: 562.9,
  fps: 1.76,
  device: "CPU",
};

// null = training in progress on Google Colab (Tesla T4); not yet measured.
export const IMPROVED_OVERALL = null;
export const IMPROVED_PER_CLASS = null;
export const IMPROVED_SPEED = null;
export const IMPROVED_STATUS = "Training in progress";

export const DATASET_INFO = {
  name: "SafeWatch Clean",
  classes: ["fire", "smoke", "no_helmet"],
  images: { train: 20450, val: 1357, test: 752 },
  boxes: {
    train: { fire: 9923, smoke: 1947, no_helmet: 3586 },
    val: { fire: 1021, smoke: 97, no_helmet: 155 },
    test: { fire: 479, smoke: 99, no_helmet: 71 },
  },
};
