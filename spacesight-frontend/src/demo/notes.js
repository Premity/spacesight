// "What to notice" notes for the demo stars, keyed by the star name in the results payload.

export const STAR_NOTES = {
  "Kepler-90": {
    headline: "Eight planets, tied with our Solar System for the most known around one star.",
    points: [
      "The two deepest dips are the gas giants: g (7.7 R⊕) and h (10.9 R⊕, nearly Jupiter-sized). The six small planets are buried in the noise in this view.",
      "Kepler-90 i (14.45 d) was found in 2017 by a neural network re-searching this same Kepler data, which is the same idea SpaceSight is built on.",
      "The periodogram is busy because eight signals and their harmonics overlap. The pipeline separates them by removing the strongest signal and searching again.",
    ],
  },
  "Kepler-11": {
    headline:
      "Six planets packed so tightly that five of them orbit closer to their star than Mercury does to the Sun.",
    points: [
      "Every planet is between 1.8 and 4.1 R⊕: puffy sub-Neptunes wrapped in thick gas envelopes.",
      "The tallest periodogram peaks sit at 13.0, 22.7 and 32.0 days, which are planets c, d and e.",
      "Kepler-11 g, at 118 days, is beyond the 0.5 to 50-day range the periodogram chart shows.",
    ],
  },
  "Kepler-186": {
    headline: "The first Earth-sized planet found in its star's habitable zone.",
    points: [
      "Kepler-186 f is 1.18 R⊕ on a 130-day orbit, where liquid water could exist on the surface.",
      "The host is a red dwarf about half the Sun's size, so even small planets block a noticeable fraction of its light.",
      "f transits only about 11 times in four years, so its BLS power (12.3) is the lowest in the system.",
    ],
  },
  "Kepler-22": {
    headline: "The first transiting planet confirmed in the habitable zone of a Sun-like star (2011).",
    points: [
      "A 290-day year means only about five transits in the whole dataset. Look for the few evenly spaced dips.",
      "The periodogram shows nothing above noise because 290 days is beyond its 0.5 to 50-day range. The detection comes from folding at the full period.",
      "At 2.3 R⊕ it could be a water world or a mini-Neptune. Its mass is still unknown.",
    ],
  },
  "Kepler-452": {
    headline: "“Earth's older cousin”: a 385-day orbit around a star very like the Sun.",
    points: [
      "Only about four transits fall inside the four years of data, so the signal is weak and comes out Medium confidence.",
      "That weakness is real: later reanalyses questioned whether Kepler-452 b can be confirmed at all.",
      "A good example of why long-period, Earth-like planets are the hardest to find.",
    ],
  },
  "Kepler-20": {
    headline: "Home of the first Earth-sized exoplanets ever found: Kepler-20 e and f (2011).",
    points: [
      "The five planets alternate in size, big, small, big, small, going outward.",
      "The tallest periodogram peak (10.85 d) is Kepler-20 c, the biggest and deepest-transiting planet.",
      "e (0.84 R⊕) and f (0.90 R⊕) are among the smallest planets in the demo, yet still clear the High bar.",
    ],
  },
  "Kepler-7": {
    headline: "A hot Jupiter so puffed up it has roughly the density of styrofoam.",
    points: [
      "Its transits dim the star by about 0.75%, deep enough to see by eye in the light curve.",
      "The periodogram has one huge peak at 4.89 days. The smaller peaks at 2.44 and 9.77 days are harmonics of the same planet, not other planets.",
      "In 2013 it became the first exoplanet to have its clouds mapped.",
    ],
  },
  "Kepler-1": {
    headline: "TrES-2 b reflects less than 1% of the light that hits it: darker than coal.",
    points: [
      "It has the deepest planetary transit in the demo set, dimming its star by about 1.4% every 2.47 days.",
      "The periodogram peak at 2.47 days is flanked by harmonics at half and double the period.",
    ],
  },
  "Kepler-2": {
    headline: "HAT-P-7 b: an ultra-hot Jupiter on a 2.2-day orbit.",
    points: [
      "It has the strongest signal in the demo (BLS power above 4,800).",
      "Its orbit is steeply tilted relative to its star's spin, a sign of a violent migration history.",
    ],
  },
  "KOI-3395": {
    headline: "Two unconfirmed candidates, the kind of signal most of a real survey consists of.",
    points: [
      "Neither dip is visible by eye. The evidence only appears once hundreds of transits are folded together.",
      "Both land at Medium confidence, above Kepler's 7.1 detection threshold but not convincing on their own.",
      "KOI-3395.02 would be smaller than Earth (0.78 R⊕) if confirmed.",
    ],
  },
  "KOI-6259": {
    headline: "Two faint candidates in a 3:2 orbital rhythm.",
    points: [
      "Their periods (4.78 and 7.19 d) have a ratio of almost exactly 1.5. Planets often settle into resonant orbits like this, which makes it likelier both are real.",
      "KOI-6259.02 falls just below Kepler's 7.1 threshold (Low). It would need follow-up before anyone believed it.",
    ],
  },
  "KOI-4178": {
    headline: "A signal right at the edge of detectability.",
    points: [
      "At BLS power 6.7 it sits below Kepler's 7.1 detection threshold, so it is reported as Low rather than silently dropped.",
      "The planet would be 1.7 R⊕, but this star's point-to-point noise is several times deeper than the transit itself.",
      "Deciding what to do with signals like this is the job of the vetting stage.",
    ],
  },
  "KOI-774": {
    headline: "It looks like a giant planet with an enormous signal, but it isn't a planet.",
    points: [
      "The giveaway is a shallower second eclipse exactly halfway between the main dips (phase 0.5). A planet can't produce that. A second star can.",
      "The periodogram's twin peaks at 3.7 and 7.4 days come from that pair of eclipses per orbit.",
      "The signal really is High, but vetting flags it as an eclipsing binary so it isn't counted as a planet.",
    ],
  },
  "KIC 8462852": {
    headline: "Boyajian's Star, sometimes called the most mysterious star in the galaxy.",
    points: [
      "Its dips reach about 21%, far too deep for any planet, and they never repeat on a schedule.",
      "After those one-off events are set aside, the BLS search finds nothing periodic: a flat, noise-only periodogram.",
      "The leading explanation today is uneven clouds of dust. It once inspired speculation about alien megastructures.",
    ],
  },
};
