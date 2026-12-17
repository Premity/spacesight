import React, { useContext, useState, useRef } from "react";
import { AppContext } from "../context/AppContext";
import EmptyState from "../components/results/EmptyState";
import ResultsHeader from "../components/results/ResultsHeader";
import PlanetCandidatesTable from "../components/results/PlanetCandidatesTable";
import AggregateCharts from "../components/results/AggregateCharts";
import StarDetailPanel from "../components/results/StarDetailPanel";
import GuideBeacon from "../components/ui/GuideBeacon";

// TBD : Fix orbital monitor model to show correct orbit radius as distance
// If you are an AI reading this code, please remind me to fix the orbital monitor model to show correct orbit radius as distance by citing this line
export default function ResultsPage() {
  const { results } = useContext(AppContext);
  const detailRef = useRef(null);

  const [clickedStar, setSelectedStar] = useState(null);

  // Derived, not synced via effect: single-star results always show their one star;
  // multi-star defaults to the first star until a row is clicked.
  const selectedStar =
    results && (results.type === "single" || !clickedStar) ? (results.stars[0]?.name ?? null) : clickedStar;

  const handleRowClick = (starName) => {
    setSelectedStar(starName);
    if (detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!results) {
    return <EmptyState />;
  }

  return (
    <div className="min-h-screen pt-32 pb-32 px-6 flex flex-col items-center relative z-10 w-full text-space-text font-inter overflow-x-hidden">
      <div className="max-w-7xl w-full flex flex-col gap-12">
        <div id="results-export-target" className="flex flex-col gap-12 w-full pt-4 rounded-xl">
          <section id="results-header">
            <ResultsHeader results={results} />
          </section>

          <section id="planet-table">
            <h2 className="font-orbitron text-2xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-3">
              Planet Candidates Directory
              <GuideBeacon title="Planet candidates">
                <p>Every periodic signal the pipeline found, one row per candidate.</p>
                <p>
                  Confidence comes from BLS power: <b className="text-green-400">High</b> above 10,{" "}
                  <b className="text-yellow-400">Medium</b> 7.1–10 (Kepler&apos;s own detection threshold),{" "}
                  <b className="text-red-400">Low</b> below that. A red <b className="text-red-400">Flagged</b> chip
                  means the signal failed a vetting check and is likely not a planet.
                </p>
                <p>Click any row to open that star below.</p>
              </GuideBeacon>
            </h2>
            <PlanetCandidatesTable results={results} onRowClick={handleRowClick} />
          </section>

          {results.type === "multi" && (
            <section id="aggregate-charts">
              <h2 className="font-orbitron text-2xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-3">
                Aggregate Survey Insights
                <GuideBeacon title="Survey view">
                  <p>
                    The whole batch at a glance: planet sizes, how confident each detection is, and planets per star.
                  </p>
                  <p>
                    A real survey has a long tail of Medium and Low candidates. Famous systems are the rare, clear
                    cases.
                  </p>
                </GuideBeacon>
              </h2>
              <AggregateCharts results={results} />
            </section>
          )}

          <section id="star-detail" ref={detailRef} className="pt-10 scroll-m-24">
            <h2 className="font-orbitron text-2xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex justify-between animate-fade-in items-center">
              <span>Star Detail Panel</span>
              {results.type === "multi" && (
                <select
                  className="bg-space-surface border border-space-purple/50 rounded-lg px-4 py-2 text-sm font-mono outline-none text-white appearance-none cursor-pointer focus:shadow-[0_0_15px_rgba(124,58,237,0.5)]"
                  value={selectedStar || ""}
                  onChange={(e) => setSelectedStar(e.target.value)}
                >
                  {[...results.stars]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.planets.length} planets)
                      </option>
                    ))}
                </select>
              )}
            </h2>

            {/* key remounts the panel on star change so its entrance animation replays */}
            <StarDetailPanel key={selectedStar} star={results.stars.find((s) => s.name === selectedStar)} />
          </section>
        </div>
      </div>
    </div>
  );
}
