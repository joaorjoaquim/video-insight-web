import { Text } from "./text";

const USES = [
  { name: "landing.uses.lecture.name", text: "landing.uses.lecture.text" },
  { name: "landing.uses.talk.name", text: "landing.uses.talk.text" },
  { name: "landing.uses.podcast.name", text: "landing.uses.podcast.text" },
  { name: "landing.uses.tutorial.name", text: "landing.uses.tutorial.text" },
  { name: "landing.uses.language.name", text: "landing.uses.language.text" },
] as const;

export function UsesSection() {
  return (
    <section className="landing-section landing-width" aria-labelledby="uses-title">
      <h2 id="uses-title" className="landing-title">
        <Text k="landing.uses.title" />
      </h2>
      <ul className="landing-uses">
        {USES.map(({ name, text }) => (
          <li key={name}>
            <strong>
              <Text k={name} />:
            </strong>{" "}
            <Text k={text} />
          </li>
        ))}
      </ul>
    </section>
  );
}
