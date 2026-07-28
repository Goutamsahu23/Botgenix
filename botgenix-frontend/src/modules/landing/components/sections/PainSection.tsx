import { painPoints } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";

export function PainSection() {
  return (
    <section className="pain-section">
      <div className="landing-container">
        <Reveal className="section-heading split-heading">
          <div>
            <span className="section-kicker">The quiet cost of repetition</span>
            <h2>Your team&apos;s time is too valuable for copy and paste.</h2>
          </div>
          <p>
            Customers expect clarity now. But the right answer is often buried
            in a document, waiting for someone on your team to find it.
          </p>
        </Reveal>

        <div className="pain-grid">
          {painPoints.map((item, index) => (
            <Reveal key={item.number} delay={index * 90}>
              <article className="pain-card">
                <div className="pain-card-top">
                  <span>{item.number}</span>
                  <i />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="pain-turn">
          <span>There is a better handoff.</span>
          <div />
          <strong>Let your knowledge answer first.</strong>
        </Reveal>
      </div>
    </section>
  );
}
