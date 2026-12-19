import { BrandLoader } from "@/components/BrandLoader";
import { Suspense } from "react";
import { AuthShell } from "./AuthShell";
import { LoginForm } from "./LoginForm";

function LoginFormFallback() {
  return (
    <section className="auth-panel">
      <BrandLoader label="Loading sign in…" />
    </section>
  );
}

function LoginStage() {
  return (
    <aside className="auth-stage">
      <div className="auth-stage-kicker">Control room</div>
      <h1>
        Your business
        <span>keeps answering.</span>
      </h1>
      <p>
        Pick up where you left off — train on new PDFs, tune the widget, and
        watch conversations land.
      </p>

      <div className="auth-proof">
        <span>
          <i /> PDF-trained
        </span>
        <span>
          <i /> Live in minutes
        </span>
        <span>
          <i /> Free plan ready
        </span>
      </div>

      <div className="auth-preview">
        <div className="auth-preview-glow" aria-hidden />
        <div className="auth-preview-card">
          <div className="auth-preview-top">
            <div className="auth-preview-dots" aria-hidden>
              <span />
              <span />
              <span />
            </div>
            <div>botgenix · live</div>
          </div>
          <div className="auth-chat">
            <div className="auth-bubble bot">
              Hi — I&apos;m trained on your docs. Ask about pricing, shipping,
              or policies.
              <small>Grounded in 12 indexed PDFs</small>
            </div>
            <div className="auth-bubble user">What&apos;s your refund window?</div>
            <div className="auth-bubble bot">
              30 days from delivery for unused items. Full policy is on page 4
              of Returns.pdf.
            </div>
          </div>
        </div>
        <div className="auth-float auth-float-a">
          <span>●</span> Indexed just now
        </div>
        <div className="auth-float auth-float-b">Widget online</div>
      </div>
    </aside>
  );
}

export function LoginPage() {
  return (
    <AuthShell>
      <LoginStage />
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
