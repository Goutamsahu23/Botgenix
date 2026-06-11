"use client";

import { useEffect } from "react";

type StableViewportProviderProps = {
  children: React.ReactNode;
};

export function StableViewportProvider({
  children,
}: StableViewportProviderProps) {
  useEffect(() => {
    const root = document.documentElement;

    if (!root.style.getPropertyValue("--org-stable-vh")) {
      root.style.setProperty("--org-stable-vh", `${window.innerHeight}px`);
    }
  }, []);

  return children;
}
