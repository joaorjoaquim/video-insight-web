import { TranscriptPassage } from "./transcript-passage";
import { Text } from "./text";

export function TranscriptSection() {
  return (
    <section className="landing-section landing-width landing-narrow" aria-labelledby="passage-title">
      <h2 id="passage-title" className="landing-title">
        <Text k="landing.transcript.title" />
      </h2>
      <p className="landing-text">
        <Text k="landing.transcript.text" />
      </p>
      <TranscriptPassage />
    </section>
  );
}
