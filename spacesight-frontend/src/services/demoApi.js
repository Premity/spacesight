// Demo backend: replays the pipeline's stage sequence on a timer and serves
// pre-computed per-star results from public/demo/ (see scripts/generate_demo_data.py).
// Exposes the same three calls as the real API so the rest of the app is unchanged.

export const DEMO_SAMPLES = [
  { slug: "kepler-90", name: "Kepler-90", kic: "11442793", hook: "Eight planets, tying our Solar System" },
  { slug: "kepler-11", name: "Kepler-11", kic: "6541920", hook: "Six tightly packed sub-Neptunes" },
  { slug: "kepler-186", name: "Kepler-186", kic: "8120608", hook: "Earth-sized world in the habitable zone" },
  { slug: "kepler-22", name: "Kepler-22", kic: "10593626", hook: "First habitable-zone transiting planet" },
  { slug: "kepler-452", name: "Kepler-452", kic: "8311864", hook: "Earth's older cousin, a 385-day year" },
  { slug: "kepler-20", name: "Kepler-20", kic: "6850504", hook: "First Earth-sized exoplanets found" },
  { slug: "kepler-7", name: "Kepler-7", kic: "5780885", hook: "Puffy hot Jupiter with deep transits" },
  { slug: "kepler-1", name: "Kepler-1", kic: "11446443", hook: "TrES-2 b, darker than coal" },
  { slug: "kepler-2", name: "Kepler-2", kic: "10666592", hook: "HAT-P-7 b, a scorching hot Jupiter" },
  { slug: "koi-3395", name: "KOI-3395", kic: "3219037", hook: "Two unconfirmed candidates near the threshold" },
  { slug: "koi-6259", name: "KOI-6259", kic: "2161949", hook: "Two faint, unconfirmed candidates" },
  { slug: "koi-4178", name: "KOI-4178", kic: "5197233", hook: "A whisper below the detection threshold" },
  { slug: "koi-774", name: "KOI-774", kic: "11656840", hook: "A giant planet? Look closer" },
  { slug: "kic-8462852", name: "KIC 8462852", kic: "8462852", hook: "Boyajian's Star: strange dips, no planets" },
];

const NPZ_BYTES = 1_150_000; // ~one long-cadence Q1–Q17 light curve
const DEFAULT_SINGLE = ["kepler-90"];
const DEFAULT_BATCH = ["kepler-90", "kepler-11", "kepler-186", "kepler-7", "kic-8462852"];

// Seconds spent in each backend stage, per star.
const STAGE_PLAN = [
  ["loading", 0.6],
  ["preprocessing", 1.0],
  ["cnn_inference", 0.9],
  ["bls_analysis", 1.4],
  ["generate_visualizations", 0.6],
];
const STAGE_INDEX = {
  start: 1,
  loading: 2,
  preprocessing: 3,
  cnn_inference: 4,
  bls_analysis: 5,
  generate_visualizations: 6,
  done: 7,
};
const START_DELAY = 0.8;
const STAR_SECONDS = STAGE_PLAN.reduce((s, [, d]) => s + d, 0);

const jobs = new Map();
const bySlug = Object.fromEntries(DEMO_SAMPLES.map((s) => [s.slug, s]));

const fileNameFor = (sample) => `KIC_${sample.kic}.npz`;

/** A stand-in for a dropped File, built from a sample selection. */
export function makeSampleFile(slugs) {
  if (slugs.length === 1) {
    const sample = bySlug[slugs[0]];
    return { name: fileNameFor(sample), size: NPZ_BYTES, demoSlugs: slugs };
  }
  return { name: `kepler_selection.zip`, size: Math.round(NPZ_BYTES * 0.92 * slugs.length), demoSlugs: slugs };
}

function resolveSlugs(file) {
  if (file.demoSlugs?.length) return file.demoSlugs;
  const ids = file.name.match(/\d{6,9}/g) ?? [];
  const matched = DEMO_SAMPLES.filter((s) => ids.includes(s.kic)).map((s) => s.slug);
  if (matched.length) return matched;
  return file.name.toLowerCase().endsWith(".zip") ? DEFAULT_BATCH : DEFAULT_SINGLE;
}

const loadStar = (slug) =>
  fetch(`${import.meta.env.BASE_URL}demo/${slug}.json`).then((r) => {
    if (!r.ok) throw new Error(`Failed to load ${slug}`);
    return r.json();
  });

export const submitLightCurve = async (file) => {
  const slugs = resolveSlugs(file);
  const jobId = crypto.randomUUID();
  jobs.set(jobId, {
    slugs,
    startedAt: performance.now(),
    stars: Promise.all(slugs.map(loadStar)),
  });
  await new Promise((r) => setTimeout(r, 400));
  return { jobId, totalStars: slugs.length };
};

export const getPipelineStatus = async (jobId) => {
  const job = jobs.get(jobId);
  if (!job) throw new Error("Unknown job");
  const total = job.slugs.length;
  const elapsed = (performance.now() - job.startedAt) / 1000;
  const base = { jobId, error: null, totalStars: total };

  if (elapsed < START_DELAY) {
    return {
      ...base,
      done: false,
      stageIndex: 1,
      stageName: "start",
      progress: 0,
      currentStar: 0,
      currentStarName: null,
    };
  }

  const t = elapsed - START_DELAY;
  const starIdx = Math.floor(t / STAR_SECONDS);
  if (starIdx >= total) {
    return {
      ...base,
      done: true,
      stageIndex: 7,
      stageName: "done",
      progress: 100,
      currentStar: total,
      currentStarName: null,
    };
  }

  let within = t - starIdx * STAR_SECONDS;
  let stage = STAGE_PLAN[0][0];
  let pct = 0;
  for (const [name, dur] of STAGE_PLAN) {
    stage = name;
    if (within < dur) {
      pct = Math.round((within / dur) * 100);
      break;
    }
    within -= dur;
  }

  return {
    ...base,
    done: false,
    stageIndex: STAGE_INDEX[stage],
    stageName: stage,
    progress: pct,
    currentStar: starIdx + 1,
    currentStarName: fileNameFor(bySlug[job.slugs[starIdx]]),
  };
};

export const getResults = async (jobId) => {
  const job = jobs.get(jobId);
  if (!job) throw new Error("Unknown job");
  const stars = (await job.stars).map((s, i) => ({ ...s, id: `${jobId}-${i}` }));
  return {
    type: stars.length > 1 ? "multi" : "single",
    totalStars: stars.length,
    totalPlanets: stars.reduce((n, s) => n + s.planets.length, 0),
    totalObservationSpan: Math.round(stars.reduce((n, s) => n + s.observationSpan, 0) * 100) / 100,
    totalDataPoints: stars.reduce((n, s) => n + s.dataPoints, 0),
    stars,
  };
};
