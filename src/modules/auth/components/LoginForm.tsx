"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRightIcon,
  AtIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  SparkleIcon,
} from "@/lib/icons";
import { LoginSocialButtons } from "./LoginSocialButtons";

const inputClassName =
  "w-full rounded-xl border border-neutral-200 bg-neutral-100 py-2.5 pr-4 pl-9 text-body-md text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password || isSubmitting) return;

    setIsSubmitting(true);
    // TODO: replace with real login API call
    router.push("/");
  };

  return (
    <div className="flex min-h-dvh flex-col overflow-y-auto bg-surface px-5 py-4 sm:px-8 lg:h-full lg:min-h-0 lg:px-10">
      <div className="mx-auto flex w-full max-w-md min-h-0 flex-1 flex-col justify-center gap-4 py-2">
        <div className="flex shrink-0 justify-end">
          <div className="flex max-w-xs gap-2.5 rounded-xl border border-tertiary-100 bg-tertiary-50 px-3 py-2.5">
            <SparkleIcon className="mt-0.5 shrink-0 text-tertiary-500" />
            <div>
              <p className="text-label-sm font-semibold tracking-wider text-tertiary-600 uppercase">
                AI Suggestion
              </p>
              <p className="mt-0.5 text-body-sm text-tertiary-700/80">
                Use your enterprise SSO for faster access to shared bot
                deployments.
              </p>
            </div>
          </div>
        </div>

        <div className="shrink-0 space-y-1.5">
          <h1 className="font-headline text-headline-sm text-neutral-900">
            Welcome back
          </h1>
          <p className="text-body-sm text-neutral-500">
            Sign in to manage your AI digital curator.
          </p>
        </div>

        <div className="min-h-0 shrink space-y-3">
          <LoginSocialButtons compact />

          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-neutral-200" />
            <span className="text-label-sm font-medium tracking-wider text-neutral-400 uppercase">
              Or email
            </span>
            <div className="h-px flex-1 bg-neutral-200" />
          </div>

          <form className="space-y-3" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label
                htmlFor="work-email"
                className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
              >
                Work email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400">
                  <AtIcon />
                </span>
                <input
                  id="work-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@company.com"
                  autoComplete="email"
                  className={inputClassName}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="password"
                  className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-label-sm font-medium text-primary-500 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400">
                  <LockIcon />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`${inputClassName} pr-10`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400 transition-colors hover:text-neutral-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={keepSignedIn}
                onChange={(event) => setKeepSignedIn(event.target.checked)}
                className="size-3.5 rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
              />
              <span className="text-body-sm text-neutral-600">
                Keep me signed in for 30 days
              </span>
            </label>

            <button
              type="submit"
              disabled={!email.trim() || !password || isSubmitting}
              className="btn btn-primary flex w-full items-center justify-center gap-2 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Signing in..." : "Sign In to Workspace"}
              <ArrowRightIcon />
            </button>
          </form>

          <p className="text-center text-body-sm text-neutral-600">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/signup"
              className="font-medium text-primary-500 hover:underline"
            >
              Create Workspace
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap justify-center gap-x-5 gap-y-1 pt-2 text-label-sm text-neutral-400">
          <Link href="/privacy" className="hover:text-neutral-600">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-neutral-600">
            Terms of Service
          </Link>
          <Link href="/status" className="hover:text-neutral-600">
            Security Status
          </Link>
        </div>
      </div>
    </div>
  );
}
