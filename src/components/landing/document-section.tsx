import { DocumentPages } from "./document-pages";
import { Text } from "./text";

export function DocumentSection() {
  return (
    <section className="landing-section landing-width" aria-labelledby="document-title">
      <h2 id="document-title" className="landing-title">
        <Text k="landing.document.title" />
      </h2>
      <p className="landing-text">
        <Text k="landing.document.text" />
      </p>
      <DocumentPages />
    </section>
  );
}
