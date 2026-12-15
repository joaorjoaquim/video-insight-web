import { Text } from "./text";

export function FreeSection() {
  return (
    <section className="landing-section landing-width" aria-labelledby="free-title">
      <h2 id="free-title" className="landing-title">
        <Text k="landing.free.title" />
      </h2>
      <p className="landing-text">
        <Text k="landing.free.text" />
      </p>
    </section>
  );
}
