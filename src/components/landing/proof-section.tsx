import { ProvenPoints } from "./proven-points";
import { Text } from "./text";

export function ProofSection() {
  return (
    <section className="landing-section landing-width" aria-labelledby="proof-title">
      <h2 id="proof-title" className="landing-title">
        <Text k="landing.proof.title" />
      </h2>
      <p className="landing-text">
        <Text k="landing.proof.text" />
      </p>
      <ProvenPoints />
    </section>
  );
}
