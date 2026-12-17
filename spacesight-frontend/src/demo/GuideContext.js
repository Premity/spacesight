import { createContext, useContext } from "react";

export const GuideContext = createContext({ guideOn: false, setGuideOn: () => {} });

export const useGuide = () => useContext(GuideContext);
