import { GitHubIcon, GoogleIcon } from "@/lib/icons";

type SocialAuthButtonsProps = {
  compact?: boolean;
};

export function SocialAuthButtons({ compact = false }: SocialAuthButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        className={`flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-surface px-3 text-body-md font-medium text-neutral-700 transition-colors hover:bg-neutral-50 ${compact ? "py-2" : "py-3"}`}
      >
        <GoogleIcon />
        Google
      </button>
      <button
        type="button"
        className={`flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-surface px-3 text-body-md font-medium text-neutral-700 transition-colors hover:bg-neutral-50 ${compact ? "py-2" : "py-3"}`}
      >
        <GitHubIcon />
        GitHub
      </button>
    </div>
  );
}
