"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon } from "@/lib/icons";
import { create as createOrg, list as listOrgs } from "@/lib/api/organizations";
import { create as createBot, list as listBots } from "@/lib/api/bots";
import { ApiError } from "@/lib/api/errors";
import { useOrg } from "@/components/providers/OrgProvider";
import { setStoredOrgId } from "@/lib/auth/org-storage";
import {
  getIndustryLabel,
  industryOptions,
  teamSizeOptions,
} from "../constants/organizationOptions";
import { AuthBrand } from "./AuthBrand";

export function OrganizationSetupForm() {
  const router = useRouter();
  const { refresh, setCurrentOrgId } = useOrg();
  const [organizationName, setOrganizationName] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      let orgId: string;

      try {
        const org = await createOrg({ name: organizationName.trim() });
        orgId = org.id;
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === 409 || err.code === "CONFLICT")
        ) {
          const memberships = await listOrgs();
          const existing = memberships[0];
          if (!existing?.organizationId) throw err;
          orgId = existing.organizationId;
        } else {
          throw err;
        }
      }

      setStoredOrgId(orgId);
      setCurrentOrgId(orgId);

      const existingBots = await listBots(orgId);
      if (existingBots.length === 0) {
        const industryLabel = getIndustryLabel(industry);
        await createBot(
          {
            name: `${organizationName.trim()} Assistant`,
            description: `${industryLabel} support assistant`,
            welcomeMessage: `Hi! I'm the ${organizationName.trim()} assistant. Ask me anything about our business.`,
            themeColor: "#4361EE",
          },
          orgId,
        );
      }

      await refresh();
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to create your workspace. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid =
    organizationName.trim().length >= 2 && industry !== "" && teamSize !== "";

  return (
    <section className="auth-panel">
      <AuthBrand />
      <div className="auth-progress" aria-hidden>
        <span className="active" />
        <span className="active" />
        <span />
      </div>
      <div className="auth-panel-kicker">Step 2 of 3</div>
      <h1>Name the business that answers itself.</h1>
      <p>
        We&apos;ll put you on the Free plan and create your first assistant for
        this industry.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        {error ? <div className="auth-error">{error}</div> : null}

        <div className="auth-field">
          <label htmlFor="organization-name">Organization name</label>
          <input
            id="organization-name"
            type="text"
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            placeholder="e.g. Northwind Commerce"
            className="auth-input"
            style={{ paddingLeft: 14 }}
            required
            minLength={2}
          />
        </div>

        <div className="auth-grid-2">
          <div className="auth-field">
            <label htmlFor="industry">Industry</label>
            <select
              id="industry"
              value={industry}
              onChange={(event) => setIndustry(event.target.value)}
              className="auth-select"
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

          <div className="auth-field">
            <label htmlFor="team-size">Team size</label>
            <select
              id="team-size"
              value={teamSize}
              onChange={(event) => setTeamSize(event.target.value)}
              className="auth-select"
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

        <div className="auth-insight">
          <div>
            <strong>What we create</strong>
            A Free-plan workspace plus a starter chatbot tuned for{" "}
            <b>{getIndustryLabel(industry)}</b>. Upload PDFs next to make it
            smart.
          </div>
        </div>

        <button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="auth-submit"
        >
          {isSubmitting ? <BrandLoader label="Creating workspace…" size="small" inline /> : "Launch dashboard"}
          <ArrowRightIcon />
        </button>
      </form>
    </section>
  );
}
