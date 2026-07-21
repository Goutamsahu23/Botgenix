"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import * as organizationsApi from "@/lib/api/organizations";
import type { OrgMembership } from "@/lib/api/types";
import {
  clearStoredOrgId,
  getStoredOrgId,
  setStoredOrgId,
} from "@/lib/auth/org-storage";
import { useAuth } from "./AuthProvider";

type OrgContextValue = {
  memberships: OrgMembership[];
  currentOrgId: string | null;
  setCurrentOrgId: (orgId: string | null) => void;
  refresh: () => Promise<void>;
  loading: boolean;
  /** True after at least one successful org list for the current user. */
  ready: boolean;
};

const OrgContext = createContext<OrgContextValue | null>(null);

function pickOrgId(memberships: OrgMembership[]) {
  const storedOrgId = getStoredOrgId();
  return (
    memberships.find(
      (membership) => membership.organizationId === storedOrgId,
    )?.organizationId ??
    memberships[0]?.organizationId ??
    null
  );
}

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [memberships, setMemberships] = useState<OrgMembership[]>([]);
  const [currentOrgId, setCurrentOrgIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  const setCurrentOrgId = useCallback((orgId: string | null) => {
    setCurrentOrgIdState(orgId);
    if (orgId) setStoredOrgId(orgId);
    else clearStoredOrgId();
  }, []);

  const refresh = useCallback(async () => {
    if (!user) {
      setMemberships([]);
      setCurrentOrgId(null);
      setReady(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const nextMemberships = await organizationsApi.list();
      setMemberships(nextMemberships);
      setCurrentOrgId(pickOrgId(nextMemberships));
      setReady(true);
    } finally {
      setLoading(false);
    }
  }, [user, setCurrentOrgId]);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }

    let active = true;

    if (!user) {
      setMemberships([]);
      setCurrentOrgId(null);
      setReady(false);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setReady(false);

    organizationsApi
      .list()
      .then((nextMemberships) => {
        if (!active) return;
        setMemberships(nextMemberships);
        setCurrentOrgId(pickOrgId(nextMemberships));
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        // Keep prior memberships if any; do not mark ready so we don't
        // falsely send users to workspace setup on a transient failure.
        setReady(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, setCurrentOrgId]);

  const value = useMemo(
    () => ({
      memberships,
      currentOrgId,
      setCurrentOrgId,
      refresh,
      loading: authLoading || loading,
      ready,
    }),
    [
      memberships,
      currentOrgId,
      setCurrentOrgId,
      refresh,
      authLoading,
      loading,
      ready,
    ],
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrg(): OrgContextValue {
  const context = useContext(OrgContext);
  if (!context) {
    throw new Error("useOrg must be used within OrgProvider");
  }
  return context;
}
