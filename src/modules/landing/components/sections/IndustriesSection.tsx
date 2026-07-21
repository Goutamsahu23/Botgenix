import { industries } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";

export function IndustriesSection() {
  return (
    <section className="industries-section">
      <div className="landing-container">
        <Reveal className="section-heading centered-heading">
          <span className="section-kicker">Built for knowledge-rich businesses</span>
          <h2>Your documents already know the answer.</h2>
          <p>Botgenix helps customers find it, whatever business you are in.</p>
        </Reveal>
        <div className="industries-list">
          {industries.map(([name, description], index) => (
            <Reveal key={name} delay={(index % 3) * 60}>
              <article className="industry-row">
                <span className="industry-icon">
                  {["⌘", "◇", "+", "⌂", "◫", "✦"][index]}
                </span>
                <div>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
                <span className="industry-arrow">↗</span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
