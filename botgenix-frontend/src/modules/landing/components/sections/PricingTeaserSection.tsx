import Link from "next/link";
import { plans } from "../../constants/landingContent";
import { Reveal } from "@/lib/motion/Reveal";
import { BotIcon, FileTextIcon, MessageSquareIcon } from "@/lib/icons";

const limitIcons = [BotIcon, FileTextIcon, MessageSquareIcon];

export function PricingTeaserSection() {
  return (
    <section className="pricing-section" id="pricing">
      <div className="landing-container">
        <Reveal className="section-heading centered-heading">
          <span className="section-kicker light">Simple, honest pricing</span>
          <h2>Start small. Scale when it earns it.</h2>
          <p>Every plan gives you the core Botgenix experience.</p>
        </Reveal>

        <div className="pricing-grid">
          {plans.map((plan, index) => (
            <Reveal key={plan.name} delay={index * 90}>
              <article className={`price-card ${plan.featured ? "featured" : ""}`}>
                {plan.featured && <span className="popular-pill">Most popular</span>}
                <div className="price-head">
                  <h3>{plan.name}</h3>
                  <p>{plan.description}</p>
                </div>
                <div className="price">
                  <strong>{plan.price}</strong>
                  <span>/ month</span>
                </div>
                <ul>
                  {plan.limits.map((limit, index) => {
                    const Icon = limitIcons[index];
                    return <li key={limit}><span><Icon /></span>{limit}</li>;
                  })}
                </ul>
                <Link
                  href="/signup"
                  className={`landing-button ${plan.featured ? "landing-button-primary" : "landing-button-outline"}`}
                >
                  {plan.name === "Free" ? "Start free" : `Choose ${plan.name}`}
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
        <Link href="/pricing" className="pricing-link">Compare all plan details <span>→</span></Link>
      </div>
    </section>
  );
}
