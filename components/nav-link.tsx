"use client";

import { usePathname } from "next/navigation";

import { useLocale } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { localizeHref } from "@/lib/i18n/href";
import { cn } from "@/lib/utils";

// A link in the main menu that tells screen readers when it points at the page you are on.
// Sighted users get the same hint from the underline.
export function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The address in the browser has the language in it (/es/products), so the link is
  // compared with its full address, not with "/products".
  const fullHref = localizeHref(useLocale(), href);
  const isCurrentPage = pathname === fullHref;
  // "true" means "inside this section", for example a product page under Products.
  const isInSection = pathname.startsWith(`${fullHref}/`);

  return (
    <LocalizedLink
      href={href}
      aria-current={isCurrentPage ? "page" : isInSection ? "true" : undefined}
      className={cn(
        "flex h-11 items-center rounded-lg px-2 text-sm font-medium hover:bg-muted",
        (isCurrentPage || isInSection) && "underline underline-offset-4",
      )}
    >
      {children}
    </LocalizedLink>
  );
}
