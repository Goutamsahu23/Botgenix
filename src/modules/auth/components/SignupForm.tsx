"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, LockIcon, MailIcon, UserIcon } from "@/lib/icons";
import { AuthField } from "./AuthField";
import { SocialAuthButtons } from "./SocialAuthButtons";

export function SignupForm() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col overflow-y-auto bg-neutral-50 px-5 py-4 sm:px-8 lg:h-full lg:min-h-0 lg:px-10">
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary-500">
          <span className="font-headline text-sm font-bold text-white">B</span>
        </div>
        <span className="font-headline text-title-sm font-bold text-neutral-900">
          Botgenix
        </span>
      </div>

      <div className="mx-auto flex w-full max-w-md min-h-0 flex-1 flex-col justify-center gap-3 py-2">
        <div className="shrink-0 space-y-1.5">
          <span className="inline-flex w-fit rounded-full bg-tertiary-50 px-2.5 py-0.5 text-label-sm font-semibold tracking-wider text-tertiary-500 uppercase">
            Start building today
          </span>

          <h1 className="font-headline text-title-lg text-neutral-900">
            Create your workspace
          </h1>
          <p className="text-body-sm text-neutral-500">
            Join 10,000+ teams automating their workflows with Botgenix AI.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-body-sm text-primary-600">
          <CheckIcon className="shrink-0 text-primary-500" />
          Free 14-day trial. No credit card required.
        </div>

        <div className="min-h-0 shrink space-y-2.5">
          <SocialAuthButtons compact />

          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-neutral-200" />
            <span className="text-label-sm font-medium tracking-wider text-neutral-400 uppercase">
              Or continue with email
            </span>
            <div className="h-px flex-1 bg-neutral-200" />
          </div>

          <form
            className="space-y-2.5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!agreed || isSubmitting) return;

              setIsSubmitting(true);
              // TODO: replace with real signup API call
              router.push("/register-organization");
            }}
          >
            <AuthField
              compact
              label="Full name"
              icon={<UserIcon />}
              type="text"
              name="fullName"
              placeholder="John Doe"
              autoComplete="name"
            />

            <AuthField
              compact
              label="Work email"
              icon={<MailIcon />}
              type="email"
              name="email"
              placeholder="john@company.com"
              autoComplete="email"
            />

            <AuthField
              compact
              label="Password"
              icon={<LockIcon />}
              type="password"
              name="password"
              placeholder="••••••••"
              autoComplete="new-password"
              hint="Must be at least 8 characters with a symbol."
            />

            <div className="flex items-start gap-2">
              <input
                id="terms-agreement"
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 size-3.5 shrink-0 cursor-pointer rounded border-neutral-300 text-primary-500 focus:ring-primary-500"
              />
              <label
                htmlFor="terms-agreement"
                className="cursor-pointer text-label-sm text-neutral-600"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-medium text-primary-500 hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-primary-500 hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  Privacy Policy
                </Link>
                .
              </label>
            </div>

            <button
              type="submit"
              disabled={!agreed || isSubmitting}
              className="btn btn-primary w-full py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
              title={!agreed ? "Accept the terms to continue" : undefined}
            >
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
