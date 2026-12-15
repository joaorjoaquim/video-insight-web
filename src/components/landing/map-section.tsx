import { ExplorableMap } from "./explorable-map";
import { Text } from "./text";

const HEADING = "map-title";

export function MapSection() {
  return (
    <section className="landing-section landing-width map-section" aria-labelledby={HEADING}>
      <h2 id={HEADING} tabIndex={-1} className="landing-title">
        <Text k="landing.map.title" />
      </h2>
      <p className="landing-text">
        <Text k="landing.map.text" />
      </p>
      <ExplorableMap headingId={HEADING} />
    </section>
  );
}
