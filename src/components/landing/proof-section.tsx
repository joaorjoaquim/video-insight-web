import { ProvenPoints } from "./proven-points";
import { Text } from "./text";

export function ProofSection() {
  return (
    <section className="landing-section landing-width landing-split" aria-labelledby="proof-title">
      <div className="landing-lead">
        <h2 id="proof-title" className="landing-title">
          <Text k="landing.proof.title" />
        </h2>
        <p className="landing-text">
          <Text k="landing.proof.text" />
        </p>
      </div>
      <ProvenPoints />
    </section>
  );
}
