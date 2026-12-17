# Prior-Art Audit — the Anti-Literature Review

Date: 2026-08-22. Status: **record of a project-halting finding.**

This document records the outcome of a systematic prior-art survey of every research
claim SpaceSight intended to make, across both halves of the project (the Kepler
transit engine and the JWST/biosignature extension). It exists for two reasons:

1. **So the finding isn't re-discovered painfully later.** Everything below was
   checked; the citations are the evidence.
2. **So the decision to pivot is legible as reasoning, not whim.** The engineering in
   this repo is sound. What did not survive contact with the literature is the
   *novelty of the claims*, which is a different and more specific failure.

> **Scope note.** This is an audit of **claims**, not of code. Nothing here says the
> pipeline is wrong, badly built, or worthless. The architecture, the ADRs, the
> findings in [ROADMAP.md](ROADMAP.md) §F/§P/§T, and the F1 leakage discovery all
> remain valid and, in one case (F1), are independently corroborated by a 2026 paper.

---

## 1. The short version

Every research claim SpaceSight planned to make has been published, most of them
several times, several by teams with more data and more compute. In two cases
(the ML retrieval task and the spectrum-extraction task) the problem has additionally
been the subject of **international ML competitions with tens of thousands of
submissions**, public benchmark databases, and nested-sampling ground truth.

The transit half is saturated. The atmosphere half is worse than saturated — three of
its four components are *independently superseded*, and its chosen method (point-estimate
CNN regression) is a pre-2023 approach with a standing published critique.

What remains open in both halves is the same short list — calibration, cross-instrument
generalization, interpretability, hybrid modelling — and every item on it is a
**measurement/diagnostic study**, not a system. That mismatch (open problems are
paper-shaped; this project needs to be system-shaped) is what makes the domain
unworkable for this team *right now*, and is the actual reason for the pivot.

---

## 2. Table A — the anti-literature review

Every claim SpaceSight wanted to make, and who already made it.

### 2a. Transit detection (the Kepler engine)

| # | Our claim / wish | Status | Who already did it |
|---|---|---|---|
| A1 | CNN classifies Kepler light curves as planet / not-planet | **Dead — 2018** | Shallue & Vanderburg 2018, *AJ* 155, 94. Replicated ~200× since. |
| A2 | Global + local phase-folded dual-view CNN | **Dead** | Shallue & Vanderburg 2018 — this *is* their architecture. |
| A3 | **Three-stage Triage → Search → Vet architecture** (our ADR 0001, the core design) | **Dead — 2019** | Yu et al. 2019, *AJ* 158, 25 — Astronet-Triage + Astronet-Vetting. Refined by Tey et al. 2023 (*AJ* 165, 95). **Deployed in the TESS Quick-Look Pipeline.** |
| A4 | CNN triage gates BLS to save compute (ADR 0004, our cost-gate rationale) | **Dead *and superseded*** | The field replaced BLS rather than gating it: GPFC (Wang et al. 2024, *MNRAS* 528, 4053) is ~1000× faster than BLS; DELOS (Liu et al. 2026, arXiv:2605.29428) is 3–5× faster with better low-SNR precision. |
| A5 | Multi-planet recovery via iterative BLS pre-whitening | **Standard practice** | Long-standing in the transit-search literature; not a claim. |
| A6 | Transit injection–recovery with `batman` (ROADMAP R5) | **Not a claim at all** | Standard validation methodology since Christiansen et al. 2015 (*Kepler* pipeline injection studies I–IV). It is *how you validate*, not *what you contribute*. |
| A7 | **Kepler→TESS transfer / cross-instrument generalization** (ROADMAP R5 headline, ADR 0007 rationale) | **Taken — 3× over** | Fiscale et al. 2021, *RNAAS* 5, 91 (Kepler-pretrained CNN → TESS, no fine-tuning). **ExoMiner++** (Valizadegan et al. 2025, *AJ* 170, 287) — NASA, multisource Kepler+TESS training, 7,330 candidates delivered. **ExoVeil** (2026, arXiv:2606.02778) — claims *zero-shot* cross-mission generalization to TESS **and** PLATO cadence. |
| A8 | Instrument-agnostic "core + profile" factoring (ADR 0007) | **Sound engineering, not a paper** | An architectural pattern. No venue publishes a refactor. |
| A9 | Adding stellar parameters / diagnostic channels to the model | **Dead** | Ansdell et al. 2018 (arXiv:1810.13434); ExoMiner (Valizadegan et al. 2022, *ApJ* 926, 120); ExoNet 2026 (arXiv:2604.15560). |
| A10 | Transformer encoder over CNN features (research-directions §1 "instead") | **Dead** | Thick 2025–26 literature; TESS FFI Transformer, *MNRAS* 538, 2031 (2025). |
| A11 | Reporting accuracy / F1 on a KOI-derived split | **Considered near-meaningless now** | The field requires injection-recovery completeness + false-alarm analysis. |
| A12 | PLATO-readiness | **Contested, and simulated-data-only** | PLATO launches ~Dec 2026–Mar 2027; no science data before ~2028. ExoVeil and DELOS already stake PLATO claims on simulated data. |

### 2b. Atmospheres / biosignatures (the JWST extension)

| # | Our claim / wish | Status | Who already did it |
|---|---|---|---|
| B1 | **CNN on synthetic spectra → molecule detection** (Rung 1 core) | **Dead — 2018** | **ExoGAN** (Zingales & Waldmann 2018, *AJ* 156, 268): "able to recognize molecular features, atmospheric trace-gas abundances, and planetary parameters" from 10⁷ TauREx models. That sentence is our Rung 1 abstract. |
| B2 | **CNN → abundance regression, validated on real data** | **Dead — 2022** | Ardévol Martínez et al. 2022, *A&A* 662, A108 — a literal **1D CNN**, synthetic training, **real HST/WFC3 validation**, statistically compared against nested sampling. |
| B3 | **Multi-label molecule classification + biosignature framing** | **Dead — 2025** | Duque-Castaño, Zuluaga & Flor-Torres 2025, *MNRAS* 539, 1528 — multilabel molecule classifiers on ~10⁷ TauREx spectra at JWST-relevant low SNR, **with stellar contamination**, framed as biosignature triage. Public package: `multirex`. **This is Rung 1, published, with code.** |
| B4 | InceptionResNet1D backbone repointed to spectra | **Architecture swap ≠ contribution** | The entire 2018–2025 lineage. |
| B5 | "Faster than nested sampling" as the selling point | **Dead — thoroughly** | Every ML-retrieval paper since 2018. The 2026 review states ML retrievals go "CPU-hours → seconds." |
| B6 | **Ephemeris-driven spectrum extraction** (PRD §3, "the real link") | **Zero novelty — and the naive version is a *regression*** | `(F_in − F_out)/F_out` is the textbook *definition* of transmission spectroscopy. Eureka!, ExoTiC-JEDI, transitspectroscopy, chromatic, juliet all do it end-to-end from raw frames — and they **fit a transit model per wavelength bin** (handling limb darkening + correlated noise), which is strictly better than in/out differencing. |
| B7 | Spectrum extraction from raw detector data | **Our declared non-goal — and also a solved competition task** | Ariel Data Challenge 2024 & 2025 (NeurIPS/Kaggle): 23,000+ and 14,836 submissions respectively. |
| B8 | Point estimates rather than posteriors | **Obsolete + actively criticised** | Nixon & Madhusudhan 2020, *MNRAS* 496, 269 — the canonical critique. Field moved RF → BNN → CNN → **NPE** (Vasist et al. 2023, *A&A* 672, A147) → **flow matching + importance sampling** (Gebhard et al. 2025, *A&A* 693). |
| B9 | **Heuristic disequilibrium-pair × temperature biosignature score** (Rung 0) | **Saturated *and* naive** | Reinvents Krissansen-Totton's **available Gibbs free energy** (2018, *Sci. Adv.* 4, eaao5747) as a lookup table. Ignores Catling et al. 2018 (Bayesian framework) and the **CoLD scale** (Green et al. 2021, *Nature*). Worse: arXiv:2505.16231 shows disequilibrium often *cannot be constrained* from a spectrum well enough for the metric to mean anything. |
| B10 | Interpretability — "does the network look at the right absorption bands?" | **Dead — 2021** | Yip et al. 2021, *AJ* 162, 195, "Peeking inside the Black Box." |
| B11 | Reproducing the K2-18b biosignature result as a flagship demo | **Would age badly** | The DMS claim is disputed: Schmidt et al. 2025 (no significant DMS), Luque et al. 2025 ("insufficient evidence"), and arXiv:2508.05961, *"K2-18b Does Not Meet The Standards of Evidence For Life."* |

### 2c. Two findings that went the *other* way

Recorded for fairness — not everything was bad news.

| # | Finding | Why it matters |
|---|---|---|
| C1 | **Our F1 label-leakage discovery is corroborated and important.** | "Astro-Hunters" (arXiv:2608.18172, Aug 2026) finds training-**label provenance** produced a **29-fold** performance span vs only **1.8-fold** across six classifier families. Our F1 finding (ch1 built from catalog ephemerides ⇒ "ch1 flat" correlates with the label) is exactly this failure mode, found independently. The ROADMAP R1 truth audit targets the variable a published paper says dominates architecture by an order of magnitude. |
| C2 | **ADR 0008's "BLS is GPU-hostile" is now factually wrong.** | GTLS (arXiv:2607.00348, 2026) does GPU transit-least-squares at ~24× (3289 s → 138 s on one RTX 4090), benchmarked against **cuvarbase**, which has offered CUDA BLS for years. The BLS bottleneck is solvable with `pip install`, on hardware we already have. **ADR 0008 should be amended.** |

---

## 3. Table B — what's left, and why we can't take it

The open problems are real. They are also, without exception, the wrong *shape* for this
project. Both 2026 reviews converge on the same four: interpretability, uncertainty
calibration, cross-instrument generalization, hybrid physics+ML modelling.

| # | What's still open | Named by | Why we can't (or shouldn't) take it |
|---|---|---|---|
| D1 | **Quantifying the synthetic→real domain gap** for ML retrieval | Ariel Data Challenge 2022 team ("ML models are not immune to data drifts", Yip et al., PMLR v220); 2026 review | **Best available gap — and still unusable.** It's a measurement study: the deliverable is degradation curves. No system, no demo, no user. Also gated on the real-JWST sample being tens of spectra. |
| D2 | **Cross-instrument generalization** (NIRSpec↔NIRISS↔MIRI; Kepler↔TESS↔PLATO) | 2026 review, verbatim; Orsini et al. 2025 | Same shape problem — a transfer matrix is a table, not a product. On the transit side it's additionally *taken* (A7). |
| D3 | **Uncertainty calibration under realistic noise** | 2026 review; DELOS admits its outputs are "rankings rather than calibrated astrophysical probabilities" | Genuinely open and genuinely interesting. But it is a property *of* a model, not a thing that does something. Demo = a reliability diagram. |
| D4 | **Model-misspecification robustness** applied to atmospheres | arXiv:2509.05724, arXiv:2509.23385 (methods exist, unapplied here) | Obvious transfer opportunity ⇒ someone with a postdoc and a head start will take it first. Racing is a bad bet for a capstone. |
| D5 | **OOD detection for unmodelled chemistry** | Matchev et al. 2022 opened it; modern OOD methods unapplied | Closest to system-shaped (abstention is visible!) — but it's a feature inside a pipeline that is otherwise entirely prior art (B1–B3). |
| D6 | **Long-period / Earth-analog detection** (>150 d) | DELOS future work; the Kepler completeness cliff | Requires the long-baseline data and compute we don't have; and it's a detection-performance race against funded teams. |
| D7 | **Single-transit / monotransit detection** | ~1100 TESS single-transit events | **Window closing.** ExoVeil claimed it in June 2026. |
| D8 | **Self-supervised / foundation models for light curves** | FALCO, Astromer 2, AstroCo, JEPA (all 2025–26) | Compute-prohibitive. This is a pretraining race. |
| D9 | **Real-time / streaming transit detection** | Nobody doing it | **Premature — no data stream exists to justify it.** Alert brokers (ANTARES, ALeRCE, Fink) are built for transients, not transit search. |
| D10 | **Active learning / simulation-budget efficiency** | Thin in the atmosphere literature | Genuinely attractive (our compute constraint is authentic) — but again a methods result, not a system. |
| D11 | **ML for ground-based / citizen-science transit photometry** | Only *one* 5-page IAU proceedings paper (Creaner et al. 2025) | **Open and uncrowded — killed by economics and geography.** A working rig is ₹2L+ (8" OTA + EQ5 = ₹1,10,500; ZWO ASI533 Pro = ₹99,999–1,19,999) before guiding/filters/focuser; a complete build is ₹3.8–4.8L. Bangalore is Bortle 8–9 with a Jun–Sep monsoon. |
| D12 | **On-board / edge triage for downlink reduction** | Φ-Sat-1 precedent (ESA, Myriad 2, <2 W); no prior work on *photometric time series* | **The one with a hardware story — and it fails the pragmatics.** The CNN runs fine on a laptop, so hardware buys *measurements*, not *capability*. That makes it simultaneously a weak funding ask ("not a significant upgrade") and a project hostage to a funding decision. Also: our input is archival ground-calibrated `.npz`, so "what would this read in flight?" has no clean answer. |

---

## 4. Why the domain is being set down

Not because it's saturated — saturation alone is survivable. Because of a **shape
mismatch**:

- This project must be **system-shaped**: a working thing with a demo, a plausible
  user, and visible behaviour a panel can appreciate.
- Everything still open in the domain is **paper-shaped**: diagnostic and calibration
  studies whose deliverable is a curve.
- And the one direction that *was* system-shaped and hardware-bearing (D12) fails on
  pragmatics: the hardware can't be both a significant upgrade and a non-prerequisite.

Astronomy data is archival. That is the structural root: because the data already
exists and arrives by download, **hardware is always bolted on rather than intrinsic**,
and no funding case is ever load-bearing. Four separate hardware directions died of
this same cause.

## 5. What survives, and is worth carrying

- **The F1 / label-provenance insight (C1)** — corroborated by an independent 2026
  paper, and a genuine transferable lesson: *how labels are made dominates architecture.*
- **The threshold-calibration instinct (ADR 0006/F3)** — storing operating thresholds in
  the checkpoint rather than hardcoding them anticipates a gap four separate literatures
  name as open.
- **The triage → verify → report pattern with a calibrated gate** — the right shape for
  *any* expensive-verification pipeline, in any domain.
- **The engineering** — the pipeline, the ADR discipline, the docs. All still good.
- **ADR 0008 needs amending (C2)** before anyone trusts it again.

## 6. Sources

Transit: [Shallue & Vanderburg 2018](https://iopscience.iop.org/article/10.3847/1538-3881/aa9e09) ·
[Yu 2019](https://github.com/yuliang419/Astronet-Triage) · [Tey 2023](https://arxiv.org/pdf/2301.01371) ·
[ExoMiner](https://arxiv.org/abs/2111.10009) · [ExoMiner++](https://ui.adsabs.harvard.edu/abs/2025AJ....170..287V/abstract) ·
[GPFC](https://academic.oup.com/mnras/article/528/3/4053/7585892) · [DELOS](https://arxiv.org/html/2605.29428) ·
[ExoVeil](https://arxiv.org/html/2606.02778v3) · [Fiscale 2021](https://iopscience.iop.org/article/10.3847/2515-5172/abf56b) ·
[Astro-Hunters](https://arxiv.org/abs/2608.18172) · [GTLS](https://arxiv.org/abs/2607.00348) ·
[cuvarbase](https://johnh2o2.github.io/cuvarbase/bls.html)

Atmospheres: [ExoGAN](https://arxiv.org/abs/1806.02906) · [Márquez-Neila 2018](https://arxiv.org/abs/1806.03944) ·
[Cobb 2019](https://arxiv.org/abs/1905.10659) · [Nixon & Madhusudhan 2020](https://arxiv.org/pdf/2004.10755) ·
[Yip 2021](https://arxiv.org/abs/2011.11284) · [Ardévol Martínez 2022](https://arxiv.org/pdf/2203.01236) ·
[Vasist 2023](https://arxiv.org/abs/2301.06575) · [FlopPITy](https://arxiv.org/pdf/2401.04168) ·
[Gebhard 2025](https://arxiv.org/abs/2410.21477) · [Duque-Castaño 2025](https://academic.oup.com/mnras/article/539/2/1528/8109635) ·
[Forestano 2025](https://arxiv.org/abs/2508.04982) · [ADC 2022](https://arxiv.org/abs/2206.14633) ·
[ADC 2023 winner](https://arxiv.org/pdf/2309.09337) · [ADC 2025](https://www.kaggle.com/competitions/ariel-data-challenge-2025)

Biosignatures: [Krissansen-Totton 2018](https://arxiv.org/abs/1801.08211) · [Catling 2018](https://www.giss.nasa.gov/pubs/abs/ca07620h.html) ·
[CoLD scale](https://en.wikipedia.org/wiki/Confidence_of_Life_Detection_Scale) · [Cooke 2025](https://academic.oup.com/mnras/article/541/4/3664/8213525) ·
[Schmidt 2025](https://arxiv.org/pdf/2501.18477) · [Luque 2025](https://arxiv.org/pdf/2505.13407) ·
[K2-18b standards of evidence](https://arxiv.org/pdf/2508.05961)

Reviews: [Yakubu & Jude 2026](https://arxiv.org/abs/2606.23766) · [Computational challenges in retrieval](https://link.springer.com/article/10.1007/s41115-026-00031-9)
