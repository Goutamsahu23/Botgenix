import { pipelineSteps } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";

export function RagPipelineSection() {
  return (
    <section className="pipeline-section">
      <div className="landing-container pipeline-layout">
        <Reveal className="pipeline-copy">
          <span className="section-kicker">Behind every clear answer</span>
          <h2>A little magic.<br />A lot of good context.</h2>
          <p>
            Botgenix quietly prepares your documents and finds the most useful
            passages for each question—so every response starts with your
            business knowledge.
          </p>
          <div className="grounded-note">
            <span>✦</span>
            <div>
              <strong>Answers stay close to the source</strong>
              <small>Built from the content you choose to upload.</small>
            </div>
          </div>
        </Reveal>

        <Reveal className="pipeline-visual" delay={100}>
          <div className="pipeline-beam" aria-hidden />
          {pipelineSteps.map((step, index) => (
            <div className="pipeline-step" key={step.label}>
              <div className="pipeline-node">
                <span>{index + 1}</span>
                <i>{["□", "≡", "⌘", "⌕", "✦"][index]}</i>
              </div>
              <div>
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </div>
            </div>
          ))}
          <div className="pipeline-answer">
            <span className="answer-spark">✦</span>
            <p>“Yes—your plan can be changed at any time.”</p>
            <small>Answer composed from the most relevant passage</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
