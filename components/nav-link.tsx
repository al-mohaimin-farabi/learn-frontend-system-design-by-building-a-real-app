"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
  const isCurrentPage = pathname === href;
  // "true" means "inside this section", for example a product page under Products.
  const isInSection = pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isCurrentPage ? "page" : isInSection ? "true" : undefined}
      className={cn(
        "flex h-11 items-center rounded-lg px-2 text-sm font-medium hover:bg-muted",
        (isCurrentPage || isInSection) && "underline underline-offset-4",
      )}
    >
      {children}
    </Link>
  );
}
