"""Generate the pre-computed demo results served by the GitHub Pages build.

Each demo star gets a synthetic Kepler-like light curve (long cadence, Q1-Q17 span,
quarter gaps) with its confirmed planets injected using catalog periods, epochs,
depths and durations from the KOI cumulative table. A real Box Least Squares search
is then run on that light curve, so the periodogram, BLS powers and plotted dips are
all mutually consistent. Each output file is one star object of the backend's /results
schema; src/services/demoApi.js wraps the selected stars in the response envelope.

Run from the repo root with the backend venv:
    .venv/bin/python spacesight-frontend/scripts/generate_demo_data.py [slug ...]
"""

import json
from pathlib import Path

import numpy as np
import pandas as pd
from astropy.timeseries import BoxLeastSquares

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "spacesight-backend" / "data" / "koi_cumulative.csv"
OUT = ROOT / "spacesight-frontend" / "public" / "demo"

CADENCE = 0.020434  # Kepler long cadence, days
T_START, T_END = 131.51, 1591.0  # BKJD, Q1-Q17
N_LC_POINTS = 2000
N_PG_POINTS = 500
# Confidence tiers on BLS SNR power; 7.1 is Kepler's own detection threshold.
HIGH_POWER, MEDIUM_POWER = 10.0, 7.1
EB_SECONDARY_FRACTION = 0.3  # secondary-eclipse depth relative to primary, for the false-positive example

# Planets the KOI cumulative table lacks (Kepler-90 i was found in 2017).
EXTRA_PLANETS = {
    11442793: [dict(name="Kepler-90 i", period=14.44912, prad=1.32, depth=89.0, duration=2.81, t0=140.03)],
}

STARS = {
    "kepler-90": dict(kic=11442793, name="Kepler-90", seed=90),
    "kepler-11": dict(kic=6541920, name="Kepler-11", seed=11),
    "kepler-22": dict(kic=10593626, name="Kepler-22", seed=22),
    "kepler-7": dict(kic=5780885, name="Kepler-7", seed=7),
    "kepler-20": dict(kic=6850504, name="Kepler-20", seed=20),
    "kepler-186": dict(kic=8120608, name="Kepler-186", seed=186),
    "kepler-452": dict(kic=8311864, name="Kepler-452", seed=452),
    "kepler-1": dict(kic=11446443, name="Kepler-1", seed=1),
    "kepler-2": dict(kic=10666592, name="Kepler-2", seed=2),
    # Representative weaker cases: unconfirmed candidates near the detection floor and a false positive.
    "koi-6259": dict(kic=2161949, name="KOI-6259", seed=6259, disposition="CANDIDATE"),
    "koi-3395": dict(kic=3219037, name="KOI-3395", seed=3395, disposition="CANDIDATE"),
    "koi-4178": dict(kic=5197233, name="KOI-4178", seed=4178, disposition="CANDIDATE"),
    "koi-774": dict(kic=11656840, name="KOI-774", seed=774, disposition="FALSE POSITIVE", eclipsing_binary=True),
    "kic-8462852": dict(kic=8462852, name="KIC 8462852", seed=8462852, no_planets=True, sigma_ppm=70),
}


def lttb(time, flux, n_out):
    """Largest-Triangle-Three-Buckets downsampling (same as the backend's)."""
    n = len(time)
    if n <= n_out:
        return time, flux
    bucket = (n - 2) / (n_out - 2)
    idx = [0]
    for i in range(n_out - 2):
        a = idx[-1]
        rs, re_ = int((i + 1) * bucket) + 1, min(int((i + 2) * bucket) + 1, n)
        cs, ce = int((i + 2) * bucket) + 1, min(int((i + 3) * bucket) + 1, n)
        avg_x = time[cs:ce].mean() if cs < n else time[-1]
        avg_y = flux[cs:ce].mean() if cs < n else flux[-1]
        ax, ay = time[a], flux[a]
        areas = np.abs((ax - avg_x) * (flux[rs:re_] - ay) - (ax - time[rs:re_]) * (avg_y - ay))
        idx.append(rs + int(np.argmax(areas)))
    idx.append(n - 1)
    return time[idx], flux[idx]


def kepler_time_grid(rng):
    t = np.arange(T_START, T_END, CADENCE)
    keep = np.ones_like(t, dtype=bool)
    # Quarter boundaries: ~93 d apart with 1-3 d downlink/roll gaps.
    edge = T_START
    while edge < T_END:
        edge += rng.uniform(88, 97)
        keep &= ~((t > edge) & (t < edge + rng.uniform(1.0, 3.0)))
    # Monthly data downlinks (~0.5 d) and scattered flagged cadences.
    for m in np.arange(T_START + 30, T_END, 31):
        keep &= ~((t > m) & (t < m + 0.45))
    keep &= rng.random(len(t)) > 0.03
    return t[keep]


def trapezoid(t, period, t0, duration_d, depth):
    phase = ((t - t0 + 0.5 * period) % period) - 0.5 * period
    x = np.abs(phase)
    half = duration_d / 2
    ingress = 0.15 * duration_d
    model = np.zeros_like(t)
    full = x <= half - ingress
    model[full] = depth
    edge = (x > half - ingress) & (x < half)
    model[edge] = depth * (half - x[edge]) / ingress
    return model


def koi_label(kepoi_name):
    """K06259.01 -> KOI-6259.01"""
    num, suffix = kepoi_name[1:].split(".")
    return f"KOI-{int(num)}.{suffix}"


def catalog_planets(cat, kic, disposition="CONFIRMED"):
    rows = cat[(cat.kepid == kic) & (cat.koi_disposition == disposition)].sort_values("koi_period")
    planets = [
        dict(
            name=r.kepler_name.strip() if isinstance(r.kepler_name, str) else koi_label(r.kepoi_name),
            period=float(r.koi_period),
            prad=float(r.koi_prad),
            depth=float(r.koi_depth),
            duration=float(r.koi_duration),
            t0=float(r.koi_time0bk),
            snr=float(r.koi_model_snr),
        )
        for r in rows.itertuples()
    ]
    planets += EXTRA_PLANETS.get(kic, [])
    return sorted(planets, key=lambda p: p["period"])


def noise_sigma(planets, t):
    """Per-cadence noise implied by the catalog SNRs, so injected signals are as strong as observed."""
    sig = []
    for p in planets:
        if "snr" not in p:
            continue
        n_in = len(t) * (p["duration"] / 24) / p["period"]
        sig.append(p["depth"] * 1e-6 * np.sqrt(n_in) / p["snr"])
    return float(np.clip(np.median(sig), 40e-6, 2000e-6)) if sig else 80e-6


def boyajian_dips(t):
    """Aperiodic dimming events loosely modelled on KIC 8462852's D792 and D1500 complex."""
    events = [(792.7, 0.16, 0.9), (1206.3, 0.004, 1.5), (1519.5, 0.03, 1.2), (1540.2, 0.06, 0.7), (1568.6, 0.21, 1.6)]
    dip = np.zeros_like(t)
    for centre, depth, width in events:
        x = (t - centre) / width
        tail = np.exp(-0.4 * np.clip(x, 0, None))  # slow egress, sharp ingress
        dip += depth * np.exp(-0.5 * x**2) * tail
    return dip


def periodogram(bls, dy):
    """Dense BLS search, reduced to N_PG_POINTS display bins by taking each bin's max."""
    freqs = np.linspace(1 / 50.0, 1 / 0.5, 120_000)
    durations = np.array([0.05, 0.08, 0.12, 0.18, 0.26, 0.4])
    res = bls.power(1 / freqs, durations, objective="snr")
    period, power = np.asarray(res.period), np.asarray(res.power)
    order = np.argsort(period)
    period, power = period[order], power[order]
    edges = np.linspace(0.5, 50.0, N_PG_POINTS + 1)
    out = []
    for lo, hi in zip(edges[:-1], edges[1:], strict=True):
        m = (period >= lo) & (period < hi)
        if not m.any():
            continue
        j = np.argmax(power[m])
        out.append({"period": round(float(period[m][j]), 4), "power": round(float(power[m][j]), 4)})
    return out


def build_star(slug, cfg, cat):
    rng = np.random.default_rng(cfg["seed"])
    t = kepler_time_grid(rng)
    planets = [] if cfg.get("no_planets") else catalog_planets(cat, cfg["kic"], cfg.get("disposition", "CONFIRMED"))
    sigma = cfg.get("sigma_ppm", 0) * 1e-6 or noise_sigma(planets, t)

    flux = 1.0 + rng.normal(0, sigma, len(t))
    for p in planets:
        flux -= trapezoid(t, p["period"], p["t0"], p["duration"] / 24, p["depth"] * 1e-6)
        if cfg.get("eclipsing_binary"):
            t_sec = p["t0"] + p["period"] / 2
            flux -= trapezoid(t, p["period"], t_sec, p["duration"] / 24, EB_SECONDARY_FRACTION * p["depth"] * 1e-6)
    search = np.ones_like(t, dtype=bool)
    if cfg.get("no_planets"):
        dips = boyajian_dips(t)
        flux -= dips
        # Aperiodic events are flagged and excluded from the periodic search.
        search = dips < 3 * sigma

    dy = np.full_like(t, sigma)
    bls = BoxLeastSquares(t[search], flux[search], dy[search])

    out_planets = []
    for p in planets:
        r = bls.power([p["period"]], [p["duration"] / 24], objective="snr")
        power = float(r.power[0])
        planet = {
            "id": p["name"],
            "orbitalPeriod": round(p["period"], 2),
            "transitDepth": round(power, 4),
            "estimatedRadius": round(p["prad"], 2),
            "confidence": "High" if power > HIGH_POWER else "Medium" if power > MEDIUM_POWER else "Low",
        }
        if cfg.get("eclipsing_binary"):
            planet["flag"] = "Likely eclipsing binary: secondary eclipse at phase 0.5"
        out_planets.append(planet)

    lc_t, lc_f = lttb(t, flux, N_LC_POINTS)
    print(f"{slug:12s} sigma={sigma * 1e6:6.0f} ppm  planets: " + ", ".join(
        f"{p['id'].split()[-1]}={p['transitDepth']:.1f}/{p['confidence']}" for p in out_planets
    ))
    return {
        "id": f"demo-{slug}",
        "name": cfg["name"],
        "planets": out_planets,
        "noPlanetConfidence": 0 if out_planets else 93,
        "lightCurve": [{"time": round(float(a), 4), "flux": round(float(b), 6)} for a, b in zip(lc_t, lc_f, strict=True)],
        "blsPeriodogram": periodogram(bls, dy),
        "observationSpan": round(float(t[-1] - t[0]), 2),
        "dataPoints": int(len(t)),
    }


def main(only=None):
    """Write one star object per file; the frontend assembles the /results envelope for any selection."""
    cat = pd.read_csv(CATALOG, comment="#", low_memory=False)
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, cfg in STARS.items():
        if only and slug not in only:
            continue
        star = build_star(slug, cfg, cat)
        (OUT / f"{slug}.json").write_text(json.dumps(star, separators=(",", ":")))
    for f in sorted(OUT.glob("*.json")):
        print(f"{f.name:28s} {f.stat().st_size / 1024:7.1f} KB")


if __name__ == "__main__":
    import sys

    main(sys.argv[1:] or None)  # optionally pass slugs to regenerate a subset
