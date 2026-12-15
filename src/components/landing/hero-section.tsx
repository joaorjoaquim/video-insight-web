import { AuthButton } from "./auth-button";
import { RecordedResult } from "./recorded-result";
import { Text } from "./text";

export function HeroSection() {
  return (
    <section className="landing-width landing-hero" aria-labelledby="landing-headline">
      <div>
        <h1 id="landing-headline" className="landing-headline">
          <Text k="landing.hero.headline" />{" "}
          <span className="ital-bar">
            <Text k="landing.hero.headlineAccent" />
          </span>{" "}
          <Text k="landing.hero.headlineSuffix" />
        </h1>
        <p className="landing-text">
          <Text k="landing.hero.sub" />
        </p>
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
      <RecordedResult />
    </section>
  );
}
