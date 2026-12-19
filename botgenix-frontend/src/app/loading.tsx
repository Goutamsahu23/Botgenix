import { BrandLoader } from "@/components/BrandLoader";

export default function Loading() {
  return (
    <div className="grid min-h-[60dvh] place-items-center px-4">
      <BrandLoader label="Loading…" size="large" />
    </div>
  );
}
