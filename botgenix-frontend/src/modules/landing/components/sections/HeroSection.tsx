import Link from "next/link";
import { ProductPreview } from "../ui/ProductPreview";

export function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-orb hero-orb-one" />
      <div className="hero-orb hero-orb-two" />
      <div className="landing-container hero-layout">
        <div className="hero-copy">
          <span className="eyebrow-pill">
            <i />
            No code required <b>·</b> Live in minutes
          </span>
          <h1>
            Your business{" "}
            <span>answers itself.</span>
          </h1>
          <p>
            Train a helpful chatbot on the PDFs your business already uses,
            then deploy it to your website in minutes.
          </p>
          <div className="hero-actions">
            <Link
              href="/signup"
              className="landing-button landing-button-primary"
            >
              Start free
              <span aria-hidden>↗</span>
            </Link>
            <Link href="#how-it-works" className="landing-button landing-button-ghost">
              <span className="play-icon" aria-hidden>▶</span>
              See how it works
            </Link>
          </div>
          <div className="hero-note">
            <span>✓</span> Free plan available
            <span>✓</span> No credit card
            <span>✓</span> One-line embed
          </div>
        </div>
        <ProductPreview />
      </div>
      <div className="hero-marquee" aria-hidden>
        <span>UPLOAD</span><b>✦</b><span>ORGANIZE</span><b>✦</b>
        <span>ANSWER</span><b>✦</b><span>DELIGHT</span><b>✦</b>
      </div>
    </section>
  );
}
