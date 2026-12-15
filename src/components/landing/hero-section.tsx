import type { CSSProperties } from "react";
import { ANALYSIS, VIDEO } from "../../content/landing-example";
import { DEFAULT_LOCALE } from "../../lib/i18n/config";
import { AuthButton } from "./auth-button";
import { lineArt } from "./line-art";
import { Text } from "./text";

// The word of the headline is underlined by the line of the example's video, with its opening second marked.
const underline = {
  "--line-art": lineArt(ANALYSIS[DEFAULT_LOCALE].mindMap, VIDEO.duration),
  "--line-at": `${((VIDEO.openingSeconds / VIDEO.duration) * 100).toFixed(2)}%`,
} as CSSProperties;

export function HeroSection() {
  return (
    <section className="landing-width landing-hero" aria-labelledby="landing-headline">
      <h1 id="landing-headline" className="landing-headline">
        <Text k="landing.hero.headline" />{" "}
        <span className="ital-bar" style={underline}>
          <Text k="landing.hero.headlineAccent" />
        </span>{" "}
        <Text k="landing.hero.headlineSuffix" />
      </h1>
      <div className="landing-pitch">
        <p className="landing-text">
          <Text k="landing.hero.sub" />
        </p>
        <div>
          <div className="landing-actions">
            <AuthButton mode="signup" className="composer-button">
              <Text k="landing.signUp" />
            </AuthButton>
            <a href="#exemplo" className="quiet-button inline-flex items-center">
              <Text k="landing.hero.example" />
            </a>
          </div>
          <p className="landing-note">
            <Text k="landing.hero.note" />
          </p>
        </div>
      </div>
    </section>
  );
}
