import Image from "next/image";
import Link from "next/link";

type AuthBrandProps = {
  href?: string;
};

export function AuthBrand({ href = "/" }: AuthBrandProps) {
  return (
    <Link href={href} className="auth-brand">
      <Image src="/botgenix-lockup.png" alt="Botgenix" width={84} height={77} />
    </Link>
  );
}
