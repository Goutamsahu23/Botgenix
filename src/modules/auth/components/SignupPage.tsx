import { SignupForm } from "./SignupForm";
import { SignupHero } from "./SignupHero";

export function SignupPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,45%)_minmax(0,55%)]">
      <SignupForm />
      <SignupHero />
    </div>
  );
}
