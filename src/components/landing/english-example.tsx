import { ANALYSIS, VIDEO } from "../../content/landing-example";
import { MapDrawings } from "./map-drawings";

// Fetched on its own, only when the page is in English.
export const englishExample = {
  analysis: ANALYSIS.en,
  drawings: <MapDrawings mindMap={ANALYSIS.en.mindMap} openingSeconds={VIDEO.openingSeconds} />,
};
