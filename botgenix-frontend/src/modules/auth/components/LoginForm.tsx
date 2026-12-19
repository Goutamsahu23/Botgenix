"use client";

import { BrandLoader } from "@/components/BrandLoader";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowRightIcon,
  AtIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
} from "@/lib/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { ApiError } from "@/lib/api/errors";
import { AuthBrand } from "./AuthBrand";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const { refresh: refreshOrgs } = useOrg();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await login({ email: email.trim(), password });
      await refreshOrgs();
      const next = searchParams.get("next") || "/dashboard";
      router.push(next);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-panel">
      <AuthBrand />
      <div className="auth-panel-kicker">Welcome back</div>
      <h1>Open your answering room.</h1>
      <p>Sign in to manage bots, knowledge, and live deployments.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error ? <div className="auth-error">{error}</div> : null}

        <div className="auth-field">
          <label htmlFor="login-email">Work email</label>
          <div className="auth-field-shell">
            <span>
              <AtIcon />
            </span>
            <input
              id="login-email"
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@company.com"
              autoComplete="email"
              className="auth-input"
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-field-shell">
            <span>
              <LockIcon />
            </span>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="auth-input has-toggle"
              required
            />
            <button
              type="button"
              className="auth-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={!email.trim() || !password || isSubmitting}
          className="auth-submit"
        >
          {isSubmitting ? <BrandLoader label="Signing in…" size="small" inline /> : "Enter workspace"}
          <ArrowRightIcon />
        </button>
      </form>

      <p className="auth-footer">
        New here? <Link href="/signup">Create a free workspace</Link>
      </p>
    </section>
  );
}
