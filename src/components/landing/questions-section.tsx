import { Text } from "./text";

const QUESTIONS = [
  { question: "landing.questions.videos.q", answer: "landing.questions.videos.a" },
  { question: "landing.questions.time.q", answer: "landing.questions.time.a" },
  { question: "landing.questions.trust.q", answer: "landing.questions.trust.a" },
  { question: "landing.questions.limit.q", answer: "landing.questions.limit.a" },
  { question: "landing.questions.privacy.q", answer: "landing.questions.privacy.a" },
] as const;

export function QuestionsSection() {
  return (
    <section className="landing-section landing-width landing-split" aria-labelledby="questions-title">
      <h2 id="questions-title" className="landing-title">
        <Text k="landing.questions.title" />
      </h2>
      <div>
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="landing-question">
            <summary>
              <Text k={question} />
            </summary>
            <p>
              <Text k={answer} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
