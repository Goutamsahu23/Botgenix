import { pipelineSteps } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";
import { DatabaseIcon, FileTextIcon, LayersIcon, MessageSquareIcon, SearchIcon } from "@/lib/icons";

const pipelineIcons = [FileTextIcon, LayersIcon, DatabaseIcon, SearchIcon, MessageSquareIcon];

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
            <span><FileTextIcon /></span>
            <div>
              <strong>Answers stay close to the source</strong>
              <small>Built from the content you choose to upload.</small>
            </div>
          </div>
        </Reveal>

        <Reveal className="pipeline-visual" delay={100}>
          <div className="pipeline-beam" aria-hidden />
          {pipelineSteps.map((step, index) => {
            const Icon = pipelineIcons[index];
            return (
              <div className="pipeline-step" key={step.label}>
                <div className="pipeline-node">
                  <span>{index + 1}</span>
                  <i><Icon /></i>
                </div>
                <div>
                  <strong>{step.label}</strong>
                  <small>{step.detail}</small>
                </div>
              </div>
            );
          })}
          <div className="pipeline-answer">
            <span className="answer-spark"><MessageSquareIcon /></span>
            <p>“Yes—your plan can be changed at any time.”</p>
            <small>Answer composed from the most relevant passage</small>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
