"use client";

import { BrandLoader } from "@/components/BrandLoader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon, LockIcon, MailIcon, UserIcon } from "@/lib/icons";
import { useAuth } from "@/components/providers/AuthProvider";
import { ApiError } from "@/lib/api/errors";
import { AuthBrand } from "./AuthBrand";

export function SignupForm() {
  const router = useRouter();
  const { register } = useAuth();
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <section className="auth-panel">
      <AuthBrand />
      <div className="auth-panel-kicker">Start free</div>
      <h1>Build the bot that answers for you.</h1>
      <p>
        Create an account, name your workspace, upload PDFs — deploy the same
        day.
      </p>

      <form
        className="auth-form"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!agreed || isSubmitting) return;

          setIsSubmitting(true);
          setError(null);

          try {
            await register({
              name: fullName.trim(),
              email: email.trim(),
              password,
            });
            router.push("/register-organization");
          } catch (err) {
            setError(
              err instanceof ApiError
                ? err.message
                : "Unable to create your account. Please try again.",
            );
          } finally {
            setIsSubmitting(false);
          }
        }}
      >
        {error ? <div className="auth-error">{error}</div> : null}

        <div className="auth-field">
          <label htmlFor="signup-name">Full name</label>
          <div className="auth-field-shell">
            <span>
              <UserIcon />
            </span>
            <input
              id="signup-name"
              type="text"
              name="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Alex Morgan"
              autoComplete="name"
              className="auth-input"
              required
              minLength={2}
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="signup-email">Work email</label>
          <div className="auth-field-shell">
            <span>
              <MailIcon />
            </span>
            <input
              id="signup-email"
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="alex@company.com"
              autoComplete="email"
              className="auth-input"
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <div className="auth-field-shell">
            <span>
              <LockIcon />
            </span>
            <input
              id="signup-password"
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              className="auth-input"
              required
              minLength={8}
            />
          </div>
          <p className="auth-hint">At least 8 characters with a symbol.</p>
        </div>

        <label className="auth-check">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>
            I agree to the Terms of Service and Privacy Policy for Botgenix.
          </span>
        </label>

        <button
          type="submit"
          disabled={!agreed || isSubmitting}
          className="auth-submit"
          title={!agreed ? "Accept the terms to continue" : undefined}
        >
          {isSubmitting ? <BrandLoader label="Creating account…" size="small" inline /> : "Create free account"}
          <ArrowRightIcon />
        </button>
      </form>

      <p className="auth-footer">
        Already building? <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
