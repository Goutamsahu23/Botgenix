const ORG_STORAGE_KEY = "botgenix:orgId";

export function getStoredOrgId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ORG_STORAGE_KEY);
}

export function setStoredOrgId(orgId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ORG_STORAGE_KEY, orgId);
}

export function clearStoredOrgId(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ORG_STORAGE_KEY);
}
