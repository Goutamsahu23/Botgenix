import { LoginForm } from "./LoginForm";
import { LoginHero } from "./LoginHero";

export function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,55%)_minmax(0,45%)]">
      <LoginHero />
      <LoginForm />
    </div>
  );
}
