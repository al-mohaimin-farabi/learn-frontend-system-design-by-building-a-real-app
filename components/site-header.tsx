import { LanguageSwitcher } from "@/components/language-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { NavLink } from "@/components/nav-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/features/account";
import { CartLink } from "@/features/cart";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function SiteHeader() {
  const { common } = await getDictionary();
  const links = [
    { href: "/products", label: common.nav.products },
    { href: "/search", label: common.nav.search },
    { href: "/seller", label: common.nav.seller },
  ];

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 px-4 py-1">
        <LocalizedLink
          href="/"
          className="me-auto flex h-11 items-center text-lg font-bold tracking-tight"
        >
          {common.site.name}
        </LocalizedLink>
        <nav aria-label={common.nav.main} className="flex items-center">
          {links.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
          <CartLink />
          <AccountMenu />
        </nav>
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
