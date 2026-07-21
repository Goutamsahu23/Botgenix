import Link from "next/link";
import { Reveal } from "@/lib/motion/Reveal";

export function FinalCtaSection() {
  return (
    <section className="final-cta-section">
      <div className="landing-container">
        <Reveal className="final-cta">
          <div className="cta-orbit orbit-one" />
          <div className="cta-orbit orbit-two" />
          <span className="section-kicker light">Your docs are ready when you are</span>
          <h2>Give every question<br />a place to go.</h2>
          <p>
            Build your first document-trained assistant today. Start on the
            free plan and publish when it feels right.
          </p>
          <Link href="/signup" className="landing-button landing-button-white">
            Start building for free <span>↗</span>
          </Link>
          <small>No credit card required · Set up in minutes</small>
        </Reveal>
      </div>
    </section>
  );
}
