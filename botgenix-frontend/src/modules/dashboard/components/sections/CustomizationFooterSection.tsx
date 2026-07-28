import Link from "next/link";
import { customizationContent } from "../../constants/customizationContent";

export function CustomizationFooterSection() {
  const { footer } = customizationContent;

  return (
    <footer className="mt-auto flex flex-col items-center justify-between gap-3 border-t border-neutral-200 px-6 py-4 text-body-sm text-neutral-400 sm:flex-row lg:px-8">
      <p>{footer.copyright}</p>
      <nav className="flex flex-wrap items-center justify-center gap-4">
        {footer.links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-label-sm font-semibold tracking-wider uppercase transition-colors hover:text-neutral-700"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
