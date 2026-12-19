import { magicSteps } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";
import { ArrowRightIcon, CheckIcon, LayersIcon, MessageSquareIcon, UploadIcon } from "@/lib/icons";

const stepIcons = [UploadIcon, LayersIcon, MessageSquareIcon];

export function MagicFlowSection() {
  return (
    <section className="magic-section" id="how-it-works">
      <div className="landing-container">
        <Reveal className="section-heading centered-heading">
          <span className="section-kicker light">How it works</span>
          <h2>From document to conversation.<br />In three simple moves.</h2>
          <p>No complicated setup. No new workflow for your team to learn.</p>
        </Reveal>

        <div className="magic-flow">
          <div className="magic-line" aria-hidden />
          {magicSteps.map((step, index) => {
            const Icon = stepIcons[index];
            return (
              <Reveal key={step.number} delay={index * 120}>
                <article className="magic-card">
                  <div className="magic-number">
                    <span>{step.number}</span>
                    <i><Icon className="size-4" /></i>
                  </div>
                  <span className="magic-eyebrow">{step.eyebrow}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <div className={`magic-miniature miniature-${index + 1}`}>
                    {index === 0 && (
                      <>
                        <span>PDF</span>
                        <div><b>product-handbook.pdf</b><small>Ready to learn</small></div>
                        <i><CheckIcon /></i>
                      </>
                    )}
                    {index === 1 && (
                      <>
                        <div className="learn-rings"><i /><i /><i /><b><LayersIcon /></b></div>
                        <small>Organizing your knowledge</small>
                      </>
                    )}
                    {index === 2 && (
                      <>
                        <div className="mini-widget">
                          <b><MessageSquareIcon className="size-3" /></b><span>Ask us anything</span><i><ArrowRightIcon className="size-3" /></i>
                        </div>
                        <small>Widget is live</small>
                      </>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
