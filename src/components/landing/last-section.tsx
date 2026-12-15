import { AuthButton } from "./auth-button";
import { Text } from "./text";

export function LastSection() {
  return (
    <section className="landing-section landing-width" aria-labelledby="last-title">
      <h2 id="last-title" className="landing-title">
        <Text k="landing.last.title" />
      </h2>
      <div className="landing-actions">
        <AuthButton mode="signup" className="composer-button">
          <Text k="landing.signUp" />
        </AuthButton>
      </div>
    </section>
  );
}
