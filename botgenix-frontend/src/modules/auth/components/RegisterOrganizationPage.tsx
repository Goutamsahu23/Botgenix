"use client";

import { BrandLoader } from "@/components/BrandLoader";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useOrg } from "@/components/providers/OrgProvider";
import { AuthShell } from "./AuthShell";
import { OrganizationSetupForm } from "./OrganizationSetupForm";

function WorkspaceStage() {
  return (
    <aside className="auth-stage">
      <div className="auth-stage-kicker">Workspace foundation</div>
      <h1>
        One org.
        <span>One answering machine.</span>
      </h1>
      <p>
        Tell us who you are. Botgenix prepares the Free plan, your first bot,
        and a place to drop knowledge.
      </p>

      <div className="auth-preview">
        <div className="auth-preview-glow" aria-hidden />
        <div className="auth-preview-card">
          <div className="auth-preview-top">
            <div className="auth-preview-dots" aria-hidden>
              <span />
              <span />
              <span />
            </div>
            <div>setup · almost live</div>
          </div>
          <div className="auth-chat">
            <div className="auth-bubble bot">
              Workspace ready. Drop a product PDF or FAQ pack to start training.
              <small>Upload → extract → index → answer</small>
            </div>
            <div className="auth-bubble user">Add returns-policy.pdf</div>
            <div className="auth-bubble bot">
              Queued. I&apos;ll be ready to answer refund questions in about a
              minute.
            </div>
          </div>
        </div>
        <div className="auth-float auth-float-a">
          <span>●</span> Free plan active
        </div>
        <div className="auth-float auth-float-b">First bot queued</div>
      </div>
    </aside>
  );
}

export function RegisterOrganizationPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { memberships, loading: orgLoading, ready } = useOrg();

  useEffect(() => {
    if (authLoading || orgLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (ready && memberships.length > 0) {
      router.replace("/dashboard");
    }
  }, [
    authLoading,
    memberships.length,
    orgLoading,
    ready,
    router,
    user,
  ]);

  if (authLoading || orgLoading || (user && !ready)) {
    return (
      <div className="grid min-h-dvh place-items-center bg-neutral-50 text-neutral-500">
        <BrandLoader label="Loading your workspace…" size="large" />
      </div>
    );
  }

  if (user && ready && memberships.length > 0) {
    return (
      <div className="grid min-h-dvh place-items-center bg-neutral-50 text-neutral-500">
        <BrandLoader label="Opening dashboard…" size="large" />
      </div>
    );
  }

  return (
    <AuthShell>
      <WorkspaceStage />
      <OrganizationSetupForm />
    </AuthShell>
  );
}
