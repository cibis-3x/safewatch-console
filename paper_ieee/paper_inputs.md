# paper_inputs.md — SafeWatch

**This file is the ONLY permitted source of factual content for `paper.tex`.**

Every entry below carries a `SOURCE:` line naming the repository file the value was
read from. Anything not traceable to a repository artifact is marked
`[[NEEDS INPUT: ...]]` rather than estimated.

> **Domain note.** The prompt pack this file follows was written for federated
> learning on non-IID multi-hospital medical imaging with differential privacy and
> fairness. SafeWatch is a single-machine YOLOv9s construction-hazard detector.
> There is no federation, no DP mechanism, and no cross-client fairness objective in
> this project. Sections E (Federated Setup), F (Privacy), and G (Fairness) are
> therefore recorded as NOT APPLICABLE rather than invented. The pack's
> anti-fabrication rules, style rules, and workflow are domain-independent and are
> applied in full.

---

## A. PAPER IDENTITY

**Working title:**
Labels Before Learning: Dataset Forensics and a Verified Three-Class Benchmark for
Construction-Site Hazard Detection
SOURCE: `SafeWatch_Conference_Paper_FINAL_ForReview.docx`, title line

**Target venue (exact name):** [[NEEDS INPUT: exact venue name and year. Required to
select the correct IEEEtran options, page limit, A4-vs-letter, and whether a
copyright block is needed.]]

**Page limit:** [[NEEDS INPUT: page count including references. Drives how much of
Section IV survives the cut.]]

**Track/topic area:** [[NEEDS INPUT: e.g. computer vision / applied ML / construction
informatics track.]]

**Authors + affiliations:** [[NEEDS INPUT: full author list, affiliations, and
corresponding-author email. Not recoverable from repository artifacts.]]

---

## B. THE CONTRIBUTION

**The problem actually attacked.**
SafeWatch was scoped to eight hazard classes. Its training set was built by merging
two independently sourced YOLO-format collections. The merge copied each source's
raw integer class IDs into a shared label space without remapping. Because both
sources numbered their classes from zero, boxes depicting unrelated concepts
collided onto the same integer, so the dataset was wrong about what most of its
boxes contained.
SOURCE: existing paper Abstract and Section III-A/III-B

**What is broken about the existing approach.**
Nothing in a standard training run surfaces this fault. A YOLO label file stores a
bare integer, not a name. The merged label file for a glove photograph is
syntactically identical to one for a fire photograph, so the model trains without
error, converges, and produces a checkpoint that loads and runs. The fault is
invisible to any check that inspects only the merged output rather than the sources
it came from.
SOURCE: existing paper Section III-A, Section V-C

**What was built that is different.**
Not an architecture and not a training method. Three artifacts:
(1) a provenance audit confirming the contamination two independent ways — byte-for-byte
file comparison against untouched sources, and an arithmetic check that merged box
counts equal the sum of the two sources' counts at the colliding index;
(2) SafeWatch-Clean, a provenance-restricted three-class benchmark keeping only
classes with an unambiguous single source, every image-label pair independently
re-scanned;
(3) a baseline measurement of the pre-existing checkpoint against the corrected
benchmark, plus a detector trained on it.
SOURCE: existing paper contributions list, Section III-C

**The single sentence a reviewer should remember.**
A dataset assembled by merging sources that were never checked against each other can
pass every superficial inspection — populated classes, tens of thousands of boxes, a
model that trains cleanly — and still be wrong about what most of those boxes contain.
SOURCE: existing paper Abstract, closing sentence

---

## C. DATASETS

**Source collections (two, both Roboflow-exported YOLO format):**
- Source 1 `fire_smoke`: 2 native classes — fire = 0, smoke = 1
- Source 2 `construction_ppe`: 7 native classes — Gloves = 0, Helmet = 1,
  Non-Helmet = 2, Person = 3, Shoes = 4, Vest = 5, bare-arms = 6

SOURCE: existing paper Section III-A

**Licence / citation for each source:** [[NEEDS INPUT: Roboflow project URLs, licence
terms, and required attribution for both collections. Needed for the dataset
availability statement; not recorded anywhere in the repository.]]

**Modality:** RGB still images from construction-site and fire/smoke photography.

**Final benchmark — SafeWatch-Clean, 3 classes:**
`nc: 3`, `names: {0: fire, 1: smoke, 2: no_helmet}`
SOURCE: `datasets/safewatch_clean/data.yaml`

**Split sizes (images):** train 20,450 · val 1,357 · test 752
SOURCE: `src/data/verifiedResults.js` → `DATASET_INFO.images`

**Box counts per split:**

| Split | fire | smoke | no_helmet |
|---|---|---|---|
| train | 9,923 | 1,947 | 3,586 |
| val   | 1,021 |    97 |   155 |
| test  |   479 |    99 |    71 |

SOURCE: `src/data/verifiedResults.js` → `DATASET_INFO.boxes`

**Validation split as actually scanned at eval time:** 1,357 images, 1,273 instances,
253 background images, 0 corrupt. Per-class image/instance counts: fire 943 images /
1,021 instances; smoke 94 / 97; third class 87 / 155.
SOURCE: `runs/phase2/baseline_clean/eval_console_log.txt`

**Preprocessing:** images resized to 640×640 (`imgsz: 640`).
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml`

**Augmentation (training):** hsv_h 0.015, hsv_s 0.7, hsv_v 0.4, translate 0.1,
scale 0.5, fliplr 0.5, mosaic 1.0 (closed for final 10 epochs), mixup 0.15,
copy_paste 0.1 (flip mode), erasing 0.4, auto_augment randaugment. degrees, shear,
perspective, flipud, cutmix all 0.
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml`

**Client partitioning / non-IID simulation:** NOT APPLICABLE — single-machine
training, no federated partition.

---

## D. MODEL & TRAINING

**Backbone:** YOLOv9s. Fused model: 197 layers, 7,170,184 parameters, 0 gradients,
26.7 GFLOPs.
SOURCE: `runs/phase2/baseline_clean/eval_console_log.txt`

**Pretrained:** `pretrained: true`. The final run was initialized from a previously
learned SafeWatch checkpoint (`runs/phase2/clean_3class/weights/last.pt`) after an
earlier session lost GPU access mid-run, then continued for 21 further epochs.
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml` (`model:` field); existing paper
Section III-D

**Input size:** 640 · **batch:** 16 · **epochs:** 21 · **optimizer:** auto
**lr0:** 0.01 · **lrf:** 0.01 · **momentum:** 0.937 · **weight_decay:** 0.0005
**warmup_epochs:** 3.0 · **warmup_momentum:** 0.8 · **warmup_bias_lr:** 0.1
**close_mosaic:** 10 · **seed:** 0 · **deterministic:** true · **amp:** true
**workers:** 2 · **device:** '0' (single GPU)
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml`

**Loss weights:** box 7.5, cls 0.5, dfl 1.5 (Ultralytics detection loss; `nbs: 64`).
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml`

**Training hardware:** Google Colab GPU (`device: '0'`; `save_dir` is a
`/content/drive/MyDrive/` path).
SOURCE: `runs/phase2/clean_3class_final-2/args.yaml`
[[NEEDS INPUT: exact GPU model. `verifiedResults.js` comments say "Tesla T4" but
args.yaml records only `device: '0'`, so the specific card is not proven by an
artifact. Confirm before stating it.]]

**Total wall-clock training time:** 11,085.3 s cumulative at epoch 21 ≈ 3.08 h.
SOURCE: `runs/phase2/clean_3class_final-2/results.csv`, final row `time` column

**Evaluation software/hardware (baseline run):** Ultralytics 8.4.128, Python 3.10.11,
torch 2.13.0+cpu, CPU inference on 11th Gen Intel Core i3-1115G4 @ 3.00 GHz.
SOURCE: `runs/phase2/baseline_clean/eval_console_log.txt`

---

## E. FEDERATED SETUP

**NOT APPLICABLE.** No federated aggregation. Training is single-machine,
single-node. There is no FedAvg/FedProx/SCAFFOLD baseline, no client sampling
fraction, and no per-round communication cost, because there are no clients and no
rounds in the federated sense.

---

## F. PRIVACY

**NOT APPLICABLE.** No differential privacy mechanism. No gradient clipping norm C
beyond ordinary optimizer behaviour, no noise multiplier, no epsilon/delta, no
privacy accountant. The paper makes no privacy claim of any kind and must not
imply one.

---

## G. FAIRNESS

**NOT APPLICABLE** in the federated sense (no worst-client accuracy, no variance
across clients).

The nearest real analogue in this project is **per-class performance disparity**:
smoke performs substantially worse than fire and no_helmet, and the paper treats that
gap as something to expose rather than average away. This is a class-imbalance and
detectability observation, not a fairness metric, and should be named as such.
SOURCE: existing paper Section V-A

---

## H. RESULTS — raw numbers

### H.1 Baseline: pre-existing 8-class checkpoint evaluated against SafeWatch-Clean (VALIDATION split)

Checkpoint: `runs/safewatch/train/weights/best.pt` · device CPU · imgsz 640 · batch 16

Overall: mAP@0.5 **0.3465622739434364** · mAP@0.5:0.95 **0.1302772338785003** ·
precision(mean) **0.3967605680482172** · recall(mean) **0.38241936515309094** ·
F1(mean) **0.3894579875348239**

Per class:

| Class | P | R | F1 | mAP@0.5 | mAP@0.5:0.95 |
|---|---|---|---|---|---|
| fire  | 0.7863055480300201 | 0.8070519098922625 | 0.7965436641263591 | 0.7396268048445244 | 0.3010644099669849 |
| smoke | 0.40397615611463156 | 0.3402061855670103 | 0.369358903723885 | 0.3000600169857849 | 0.08976729166851596 |
| third slot (see caveat) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |

Speed (ms/image): preprocess 3.114791672812686 · inference 562.917602652912 ·
loss 0.0003997052348737966 · postprocess 1.0596156226974571
→ 1.76 FPS on CPU.
SOURCE: `runs/phase2/baseline_clean/metrics_summary.json`;
`src/data/verifiedResults.js` → `BASELINE_SPEED.fps`

> **CRITICAL CAVEAT — must appear in the paper, not be quietly dropped.**
> The checkpoint's own head has id 2 = `zone_intrusion`, but this `data.yaml` has
> id 2 = `no_helmet`. IDs 0 (fire) and 1 (smoke) are correctly aligned; **id 2 is
> not.** The 0.0 row is the checkpoint's `zone_intrusion` output scored against
> `no_helmet` ground truth. It is an invalid measurement, not a real no_helmet
> score, and the paper must say so. The five remaining original classes have no
> ground-truth instances in the val split at all, so their metrics are not
> computable.
> SOURCE: `runs/phase2/baseline_clean/metrics_summary.json` → `known_caveat`

### H.2 Final model — training-time validation metrics, epoch 21

precision(B) 0.77738 · recall(B) 0.7637 · mAP@0.5(B) 0.77324 · mAP@0.5:0.95(B) 0.48978
train losses: box 0.59824, cls 0.27585, dfl 1.08607
val losses: box 1.48853, cls 0.73537, dfl 2.34074
final LR (all groups): 8.16571e-05
SOURCE: `runs/phase2/clean_3class_final-2/results.csv`, epoch 21 row

Convergence data for Fig. 2: full 21-epoch curve available in the same CSV
(columns `epoch`, `metrics/mAP50(B)`, `metrics/mAP50-95(B)`, `metrics/precision(B)`,
`metrics/recall(B)`).

### H.3 Final model — TEST split

Overall: mAP@0.5 **0.745** · precision **0.823** · recall **0.704** ·
mAP@0.5:0.95 **0.476**
Per class mAP@0.5: fire **0.902** · no_helmet **0.910** · smoke **0.422**
Smoke recall: **0.382**
Smoke error mode: 55 of 99 true instances missed; only 4 reported under a different label.
Overall F1 peaks at approximately **0.75** near a confidence threshold of **0.43**.
SOURCE: `SafeWatch_Conference_Paper_FINAL_ForReview.docx`, Sections IV-E–IV-G and
Table XI

> **PROVENANCE WEAKNESS — flagged, not hidden.**
> These test numbers are recoverable only from the prose of the previous paper
> draft. `runs/phase2/test_evaluation/` contains the plots
> (`BoxPR_curve.png`, `confusion_matrix.png`, `BoxF1_curve.png`, prediction grids)
> but **no `metrics_summary.json` and no CSV**. Unlike every figure in H.1, these
> values have no machine-readable artifact behind them in this repository.
>
> **REGENERATION ATTEMPTED 2026-08-31 — BLOCKED BY ENVIRONMENT, NOT BY CODE.**
> `paper_ieee/run_eval_test.py` was written and run against the final checkpoint
> (`runs/phase2/clean_3class_final-2/best (2).pt`) with `split="test"`. It fails
> during `import torch` with `OSError: [Errno 22] Invalid argument`. Direct reads of
> the affected files return, verbatim:
> *"The cloud operation was not completed before the time-out period expired."*
> 1,264 of 2,000 sampled `torch/**/*.py` files are OneDrive cloud-only placeholders,
> and OneDrive cannot recall them (it had consumed 7,238 s of CPU at the time of the
> check without succeeding). Pinning the tree with `attrib +P -U /s /d` did not
> change the placeholder count.
> The script is correct and ready; it will run once the venv is locally available.
> FIX: move the project off OneDrive, or fully hydrate `venv` and re-run
> `venv/Scripts/python.exe -u paper_ieee/run_eval_test.py`.
> Until that run succeeds, these remain the weakest-sourced numbers in the paper and
> must be presented as carried forward from the earlier draft.

### H.4 Side-by-side (explicitly NOT a controlled comparison)

| Metric | Baseline (validation) | Final model (test) |
|---|---|---|
| Overall mAP@0.5 | 0.347 | 0.745 |
| Fire mAP@0.5 | 0.740 | 0.902 |
| Smoke mAP@0.5 | 0.300 | 0.422 |
| No-helmet mAP@0.5 | 0.000 (invalid, see caveat) | 0.910 |

SOURCE: existing paper Table XI

The two columns are measurements on **different splits**. The gap reflects both what
the additional training changed and whatever systematic difference exists between the
splits, and this experiment cannot separate the two. Do not convert the gap into a
percentage-improvement claim.

### H.5 Ablation study

**DECIDED: no ablation subsection, and no Table III.**
`runs/phase2/` contains exactly one training configuration
(`clean_3class_final-2`). There is no second run to ablate against, and the
environment cannot currently execute training or evaluation at all (see the H.3
blocker). Inventing ablation rows is the one thing the anti-fabrication rule most
directly forbids, so the subsection is dropped rather than filled.

The paper states plainly that no ablation was performed. If ablations are wanted
later, the informative ones given this configuration would be: removing `mixup: 0.15`,
removing `copy_paste: 0.1`, and training from scratch instead of continuing from the
prior checkpoint — each isolating a component that plausibly affects the smoke class.
That is recorded as future work, not as a result.

### H.6 Statistical testing

[[NEEDS INPUT: none exists. One model, one seed (`seed: 0`), one evaluation, no
repeats, no confidence intervals, no significance test. The paper must present its
numbers as single-run point estimates. Supply multi-seed runs if a variance claim is
wanted.]]

---

## I. LIMITATIONS

- **No controlled baseline-vs-final comparison.** Baseline is validation-split, final
  is test-split. Stated plainly, not smoothed over.
- **Single run, single seed.** No multiple seeds, no confidence interval, no
  run-to-run variance check. The training history — one continued run recovering from
  an interrupted session — left no comparable second run.
- **Splits share capture source.** All three splits come from the same two Roboflow
  collections, so they differ in which photographs they contain but not in capture
  source, lighting convention, or camera type. Generalization to an unseen
  construction site is not demonstrated and is not claimed.
- **Smoke is not deployable.** At recall 0.382 a system on this checkpoint would miss
  well over half of genuine smoke events. That is a safety gap, not a rounding error.
- **Three classes only.** The original project's five other hazard categories have no
  verified source in the repository. Closing that is a data-collection problem this
  work does not attempt.
- **No deployment data.** No live-camera performance, no false-alarm rate under site
  conditions, no latency at video frame rate.
- **Reproducibility is partial.** Dataset construction and test evaluation are
  standalone scripts, but there is no single one-command harness; reproducing a table
  means re-running the corresponding script.
- **Baseline no_helmet score is invalid, not merely poor** (see H.1 caveat).

SOURCE: existing paper Sections V-B, V-D, VI, Reproducibility

---

## J. REFERENCE POOL

The previous draft cites [1]–[6] but **its docx body contains no bibliography
section**, so no entry was recoverable from the repository. All six were identified
from the citing prose and then **verified against an authoritative registry on
2026-08-31** (CrossRef, or Semantic Scholar where CrossRef had no record). None of
the fields below were written from memory. Verified entries are in
`references.bib`.

| # | Verified citation | Registry | What it does / how ours differs |
|---|---|---|---|
| [1] | J. Redmon, S. Divvala, R. Girshick, A. Farhadi, "You Only Look Once: Unified, Real-Time Object Detection," *CVPR*, pp. 779–788, 2016. DOI 10.1109/CVPR.2016.91 | CrossRef ✓ | Single-stage detection as one regression pass; we adopt the family, contribute no architecture |
| [2] | C.-Y. Wang, I.-H. Yeh, H.-Y. M. Liao, "YOLOv9: Learning What You Want to Learn Using Programmable Gradient Information," *ECCV*, 2024. arXiv:2402.13616 | arXiv + ECCV ✓ | GELAN backbone + PGI; the architecture we use ("s" variant) |
| [3] | N. D. Nath, A. H. Behzadan, S. G. Paal, "Deep Learning for Site Safety: Real-Time Detection of Personal Protective Equipment," *Automation in Construction*, vol. 112, art. 103085, 2020. DOI 10.1016/j.autcon.2020.103085 | CrossRef ✓ | ~72% accuracy on uncontrolled jobsite footage; ours audits label provenance first |
| [4] | Z. Wang, Y. Wu, L. Yang, A. Thirunavukarasu, C. Evison, Y. Zhao, "Fast Personal Protective Equipment Detection for Real Construction Sites Using Deep Learning Approaches," *Sensors*, vol. 21, no. 10, art. 3478, 2021. DOI 10.3390/s21103478 | CrossRef ✓ | CHV dataset, eight YOLO variants; v5x best mAP 86.55%, v5s fastest 52 FPS — motivated our "s" choice |
| [5] | K. Muhammad, J. Ahmad, I. Mehmood, S. Rho, S. W. Baik, "Convolutional Neural Networks Based Fire Detection in Surveillance Videos," *IEEE Access*, vol. 6, pp. 18174–18183, 2018. DOI 10.1109/ACCESS.2018.2812835 | Semantic Scholar ✓ | Fire detection under real surveillance-hardware budget; motivated our CPU baseline evaluation |
| [6] | J. Seo, S. Han, S. Lee, H. Kim, "Computer Vision Techniques for Construction Safety and Health Monitoring," *Advanced Engineering Informatics*, vol. 29, no. 2, pp. 239–251, 2015. DOI 10.1016/j.aei.2015.02.001 | CrossRef ✓ | Named reliability and dataset availability, not model accuracy, as the field's main obstacle |

> **Correction made during verification.** [6] was initially assumed to include
> "Armstrong" as a co-author. CrossRef shows the author list is Seo, Han, Lee and
> Kim. The wrong name was removed. This is exactly the failure the pack's Step 3.1
> exists to catch.

[[NEEDS INPUT: the pack asks for 15–20 references; six are cited. Nine to fourteen
more are needed — the most valuable additions would be prior work on dataset quality
auditing, label noise in object detection, and multi-source dataset merging, since
that is where this paper's actual contribution sits and where it is currently
thinnest on related work.]]
