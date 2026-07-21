import { AuthShell } from "./AuthShell";
import { SignupForm } from "./SignupForm";

function SignupStage() {
  return (
    <aside className="auth-stage">
      <div className="auth-stage-kicker">No code required</div>
      <h1>
        From silence
        <span>to self-serve.</span>
      </h1>
      <p>
        Upload your documents once. Botgenix extracts, indexes, and answers —
        so your team stops repeating itself.
      </p>

      <div className="auth-steps">
        <div className="auth-step">
          <div className="auth-step-index">01</div>
          <div>
            <strong>Create your account</strong>
            <p>Free plan included. No card. No installers.</p>
          </div>
        </div>
        <div className="auth-step">
          <div className="auth-step-index">02</div>
          <div>
            <strong>Name the workspace</strong>
            <p>We spin up your first assistant automatically.</p>
          </div>
        </div>
        <div className="auth-step">
          <div className="auth-step-index">03</div>
          <div>
            <strong>Upload &amp; deploy</strong>
            <p>Drop PDFs, wait for indexing, paste the embed snippet.</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function SignupPage() {
  return (
    <AuthShell reverse>
      <SignupStage />
      <SignupForm />
    </AuthShell>
  );
}
