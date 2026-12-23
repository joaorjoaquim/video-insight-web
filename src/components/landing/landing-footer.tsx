import { Brand } from "../layout/brand";
import { LegalSentence } from "../legal/legal-links";

export function LandingFooter() {
  return (
    <footer className="landing-width landing-foot">
      <Brand />
      <LegalSentence text="legal.read" />
    </footer>
  );
}
