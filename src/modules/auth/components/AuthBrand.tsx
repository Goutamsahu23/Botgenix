import Link from "next/link";

type AuthBrandProps = {
  href?: string;
};

export function AuthBrand({ href = "/" }: AuthBrandProps) {
  return (
    <Link href={href} className="auth-brand">
      <div className="auth-brand-mark" aria-hidden>
        B
      </div>
      <span>Botgenix</span>
    </Link>
  );
}
