import { REPO_URL } from "../../lib/links";
import { Brand } from "../layout/brand";
import { LegalSentence } from "../legal/legal-links";
import { Text } from "./text";

export function LandingFooter() {
  return (
    <footer className="landing-width landing-foot">
      <Brand />
      <p>
        <Text k="landing.foot.license" /> ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <Text k="nav.github" />
        </a>
      </p>
      <LegalSentence text="legal.read" />
    </footer>
  );
}
