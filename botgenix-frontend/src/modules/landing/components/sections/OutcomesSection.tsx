import { outcomes } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";

export function OutcomesSection() {
  return (
    <section className="outcomes-section" id="features">
      <div className="landing-container">
        <Reveal className="section-heading split-heading">
          <div>
            <span className="section-kicker">What changes with Botgenix</span>
            <h2>Less searching.<br />More serving.</h2>
          </div>
          <p>
            Give customers a faster path to the right information and give your
            team back the hours spent repeating it.
          </p>
        </Reveal>

        <div className="outcomes-grid">
          {outcomes.map((outcome, index) => (
            <Reveal key={outcome.index} delay={index * 80}>
              <article className={`outcome-card outcome-${outcome.accent}`}>
                <span className="outcome-index">{outcome.index}</span>
                <div className="outcome-art" aria-hidden>
                  {index === 0 && <><i /><i /><b>✦</b></>}
                  {index === 1 && <div className="widget-art"><b>B</b><span>How can we help?</span><i>↑</i></div>}
                  {index === 2 && <div className="chart-art"><i /><i /><i /><i /><i /></div>}
                  {index === 3 && <div className="scale-art"><span>Free</span><i /><span>Business</span></div>}
                </div>
                <div>
                  <h3>{outcome.title}</h3>
                  <p>{outcome.description}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
