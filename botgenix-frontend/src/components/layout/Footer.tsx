import Link from "next/link";

const footerLinks = {
  product: [
    { label: "Features", href: "/#features" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Pricing", href: "/pricing" },
  ],
  account: [
    { label: "Start free", href: "/signup" },
    { label: "Log in", href: "/login" },
  ],
} as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#080d18] text-white">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px]">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5 font-headline text-title-md font-bold text-white"
            >
              <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-primary-500 to-tertiary-500 text-xs shadow-lg shadow-primary-500/20">
                B
              </span>
              Botgenix
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              Turn the PDFs your business trusts into a helpful chatbot your
              customers can use anywhere.
            </p>
          </div>

          <FooterColumn title="Product" links={footerLinks.product} />
          <FooterColumn title="Account" links={footerLinks.account} />
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            &copy; 2026 Botgenix. All rights reserved.
          </p>
          <p className="text-xs text-slate-500">PDFs in. Helpful answers out.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-[.15em] text-slate-500">
        {title}
      </h3>
      <ul className="mt-4 space-y-3">
        {links.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              className="text-sm text-slate-400 transition-colors hover:text-white"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
