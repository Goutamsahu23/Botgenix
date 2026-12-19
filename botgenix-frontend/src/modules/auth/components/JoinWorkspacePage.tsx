"use client";

import { useEffect, useState } from "react";
import { BrandLoader } from "@/components/BrandLoader";
import { useAuth } from "@/components/providers/AuthProvider";
import { acceptInvitation, previewInvitation } from "@/lib/api/invitations";
import type { InvitationPreview } from "@/lib/api/invitations";
import { setStoredOrgId } from "@/lib/auth/org-storage";
import { AuthBrand } from "./AuthBrand";

export function JoinWorkspacePage() {
  const { user, loading: authLoading, login, register, logout } = useAuth();
  const [invitation, setInvitation] = useState<InvitationPreview | null>(null);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [signIn, setSignIn] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const key = new URLSearchParams(window.location.hash.slice(1)).get("invite");
    const lookup = async () => {
      try {
        if (!key) throw new Error("This invite link is incomplete. Ask a workspace admin for a new one.");
        const result = await previewInvitation(key);
        if (!active) return;
        setToken(key);
        setInvitation(result);
        setSignIn(result.hasAccount);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Unable to load the invitation.");
      } finally {
        if (active) setLoading(false);
      }
    };
    queueMicrotask(() => { if (active) void lookup(); });
    return () => { active = false; };
  }, []);

  async function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!invitation || working) return;
    const form = new FormData(event.currentTarget);
    setWorking(true);
    setError("");
    try {
      if (!user) {
        const credentials = { email: invitation.email, password: String(form.get("password") ?? "") };
        if (signIn) await login(credentials);
        else await register({ ...credentials, name: String(form.get("name") ?? "").trim() });
      }
      const result = await acceptInvitation(token);
      setStoredOrgId(result.organizationId);
      // Reload providers so the new membership is present on the first dashboard load.
      window.location.replace("/dashboard");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to join the workspace.");
      setWorking(false);
    }
  }

  async function switchAccount() {
    setWorking(true);
    setError("");
    try {
      await logout();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign out. Please try again.");
    } finally {
      setWorking(false);
    }
  }

  const wrongAccount = Boolean(user && invitation && user.email.toLowerCase() !== invitation.email.toLowerCase());

  return (
    <main className="auth-page grid min-h-dvh place-items-center px-4 py-8">
      <section className="auth-panel relative w-full max-w-lg">
        <AuthBrand />
        {loading || authLoading ? <BrandLoader label="Checking invitation…" /> : (
          <>
            <h1>{invitation ? `Join ${invitation.organizationName}` : "Workspace invitation"}</h1>
            {invitation ? (
              <p>Invited as {invitation.role === "ADMIN" ? "an admin" : "a member"} using <strong>{invitation.email}</strong>.</p>
            ) : null}
            {error ? <div className="auth-error mt-4" role="alert">{error}</div> : null}
            {wrongAccount ? (
              <div className="mt-5 grid gap-3">
                <p className="text-sm">You’re signed in as {user?.email}. Switch accounts to use the invited email.</p>
                <button type="button" className="auth-submit" disabled={working} onClick={() => void switchAccount()}>Switch account</button>
              </div>
            ) : invitation ? (
              <form className="auth-form" onSubmit={(event) => void join(event)}>
                {!user ? (
                  <>
                    {!signIn ? (
                      <label className="grid gap-1.5 text-sm font-medium">
                        Full name
                        <input name="name" autoComplete="name" className="input" minLength={2} required />
                      </label>
                    ) : null}
                    <label className="grid gap-1.5 text-sm font-medium">
                      Email
                      <input name="email" type="email" value={invitation.email} readOnly className="input" />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">
                      Password
                      <input name="password" type="password" autoComplete={signIn ? "current-password" : "new-password"} className="input" minLength={signIn ? undefined : 8} required />
                    </label>
                    {!signIn ? (
                      <>
                        <p className="auth-hint">Use at least eight characters and include a symbol.</p>
                        <label className="auth-check">
                          <input type="checkbox" required />
                          <span>I agree to the Terms of Service and Privacy Policy for Botgenix.</span>
                        </label>
                      </>
                    ) : null}
                  </>
                ) : null}
                <button type="submit" className="auth-submit" disabled={working}>
                  {working ? <BrandLoader label="Joining workspace…" size="small" inline /> : user ? "Accept invitation" : signIn ? "Sign in and join" : "Create account and join"}
                </button>
                {!user ? (
                  <button type="button" className="text-sm font-medium text-primary-500 underline" disabled={working} onClick={() => { setError(""); setSignIn((previous) => !previous); }}>
                    {signIn ? "Create an account instead" : "Already have an account? Sign in"}
                  </button>
                ) : null}
              </form>
            ) : null}
          </>
        )}
      </section>
    </main>
  );
}
