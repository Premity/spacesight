import * as demo from "./demoApi";

const BASE_URL = "http://127.0.0.1:8000";

// Demo mode (default on this branch) replays pre-computed results; set VITE_DEMO=false to hit the real backend.
export const DEMO_MODE = import.meta.env.VITE_DEMO !== "false";

// -------------------------------
// 1. SUBMIT FILE → /analyze
// -------------------------------
export const submitLightCurve = async (file) => {
  if (DEMO_MODE) return demo.submitLightCurve(file);
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE_URL}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to submit file");
  }

  const data = await response.json();
  return data; // { jobId }
};

// -------------------------------
// 2. GET STATUS → /status/{jobId}
// -------------------------------
export const getPipelineStatus = async (jobId) => {
  if (DEMO_MODE) return demo.getPipelineStatus(jobId);
  const response = await fetch(`${BASE_URL}/status/${jobId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch status");
  }

  const data = await response.json();

  return {
    jobId,
    done: data.done === true,
    stageIndex: data.stageIndex || 0,
    stageName: data.stage,
    progress: data.progress,
    error: data.error ?? null,
    currentStar: data.currentStar ?? 0,
    currentStarName: data.currentStarName ?? null,
    totalStars: data.totalStars ?? 1,
  };
};

// -------------------------------
// 3. GET RESULTS → /results/{jobId}
// -------------------------------
export const getResults = async (jobId) => {
  if (DEMO_MODE) return demo.getResults(jobId);
  const response = await fetch(`${BASE_URL}/results/${jobId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch results");
  }

  return await response.json();
};
