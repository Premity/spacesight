import { useState } from "react";
import { GuideContext } from "./GuideContext";
import { DEMO_MODE } from "../services/api";

const KEY = "spacesight.guide";

// Demo guide (beacons + per-star notes). On by default in demo mode; the choice persists per browser.
export const GuideProvider = ({ children }) => {
  const [guideOn, setGuide] = useState(() => DEMO_MODE && localStorage.getItem(KEY) !== "off");

  const setGuideOn = (on) => {
    localStorage.setItem(KEY, on ? "on" : "off");
    setGuide(on);
  };

  return <GuideContext.Provider value={{ guideOn, setGuideOn }}>{children}</GuideContext.Provider>;
};
