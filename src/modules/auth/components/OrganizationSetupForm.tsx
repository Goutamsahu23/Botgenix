"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowRightIcon, CameraIcon, SparkleIcon } from "@/lib/icons";
import {
  getIndustryLabel,
  industryOptions,
  teamSizeOptions,
} from "../constants/organizationOptions";

const inputClassName =
  "w-full rounded-xl border border-neutral-200 bg-surface px-4 py-2 text-body-md text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100";

export function OrganizationSetupForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [organizationName, setOrganizationName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push("/");
  };

  const isValid =
    organizationName.trim().length > 0 && industry !== "" && teamSize !== "";

  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:min-h-0 lg:py-0">
      <div className="mx-auto flex w-full max-w-xl min-h-0 flex-1 flex-col justify-center gap-3 py-2">
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary-500">
            <span className="font-headline text-sm font-bold text-white">B</span>
          </div>
          <span className="font-headline text-title-sm font-bold text-neutral-900">
            Botgenix
          </span>
        </div>

        <div className="shrink-0 space-y-1">
          <h1 className="font-headline text-title-lg text-neutral-900">
            Set up your{" "}
            <span className="text-primary-500">workspace.</span>
          </h1>
          <p className="text-body-sm text-neutral-500">
            Let&apos;s personalize your AI Digital Curator for your team&apos;s
            specific needs.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full space-y-2.5 rounded-2xl border border-neutral-200 bg-surface p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex size-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-neutral-400 transition-colors hover:border-primary-300 hover:bg-primary-50/50"
            >
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Organization logo preview"
                  className="size-full rounded-xl object-cover"
                />
              ) : (
                <>
                  <CameraIcon />
                  <span className="text-label-sm font-semibold tracking-wider uppercase">
                    Logo
                  </span>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />
            <div>
              <p className="font-headline text-title-sm font-semibold text-neutral-900">
                Organization Branding
              </p>
              <p className="mt-0.5 text-body-sm text-neutral-500">
                Upload your company logo for your dashboard and client
                interfaces.
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="organization-name"
              className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Organization name
            </label>
            <input
              id="organization-name"
              type="text"
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
              placeholder="e.g. Acme Innovations"
              className={inputClassName}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="website-url"
              className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
            >
              Website URL
            </label>
            <input
              id="website-url"
              type="url"
              value={websiteUrl}
              onChange={(event) => setWebsiteUrl(event.target.value)}
              placeholder="https://www.company.com"
              autoComplete="url"
              className={inputClassName}
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="industry"
                className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
              >
                Industry
              </label>
              <select
                id="industry"
                value={industry}
                onChange={(event) => setIndustry(event.target.value)}
                className={inputClassName}
              >
                {industryOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={!option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="team-size"
                className="text-label-sm font-semibold tracking-wider text-neutral-500 uppercase"
              >
                Team size
              </label>
              <select
                id="team-size"
                value={teamSize}
                onChange={(event) => setTeamSize(event.target.value)}
                className={inputClassName}
              >
                {teamSizeOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={!option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2.5 rounded-xl border border-tertiary-100 bg-tertiary-50 px-3 py-2">
            <SparkleIcon className="mt-0.5 shrink-0 text-tertiary-500" />
            <div>
              <p className="text-label-sm font-semibold text-tertiary-600">
                Botgenix Insight
              </p>
              <p className="text-body-sm text-tertiary-700/80">
                We&apos;ll pre-configure templates for the{" "}
                <span className="font-medium">
                  {getIndustryLabel(industry)}
                </span>{" "}
                industry.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className="btn btn-primary flex w-full items-center justify-center gap-2 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue to Workspace
            <ArrowRightIcon />
          </button>

          <p className="text-center text-label-sm text-neutral-400">
            Step 1 of 3: Workspace Foundation
          </p>
        </form>
      </div>
    </div>
  );
}
