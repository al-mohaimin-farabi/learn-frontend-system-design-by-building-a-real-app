import Link from "next/link";

import { AccountMenu } from "@/components/account-menu";
import { CartLink } from "@/components/cart-link";
import { NavLink } from "@/components/nav-link";

const LINKS = [
  { href: "/products", label: "Products" },
  { href: "/search", label: "Search" },
  { href: "/seller", label: "Seller" },
];

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 px-4 py-1">
        <Link
          href="/"
          className="mr-auto flex h-11 items-center text-lg font-bold tracking-tight"
        >
          Cartwheel
        </Link>
        <nav aria-label="Main" className="flex items-center">
          {LINKS.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
          <CartLink />
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
