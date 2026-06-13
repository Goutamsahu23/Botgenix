import { GoogleIcon, MicrosoftIcon } from "@/lib/icons";

type LoginSocialButtonsProps = {
  compact?: boolean;
};

export function LoginSocialButtons({ compact = false }: LoginSocialButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        className={`flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-100 px-3 text-body-md font-medium text-neutral-700 transition-colors hover:bg-neutral-200/70 ${compact ? "py-2" : "py-3"}`}
      >
        <GoogleIcon />
        Google
      </button>
      <button
        type="button"
        className={`flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-100 px-3 text-body-md font-medium text-neutral-700 transition-colors hover:bg-neutral-200/70 ${compact ? "py-2" : "py-3"}`}
      >
        <MicrosoftIcon />
        Microsoft
      </button>
    </div>
  );
}
