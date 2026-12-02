import Image from "next/image";

import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionary";

export async function HeroSection() {
  const { home } = await getDictionary();

  return (
    <section className="space-y-6">
      {/* The hero is the biggest thing on screen: fetch it first, never lazily. */}
      <Image
        src="/images/hero.jpg"
        alt={home.heroAlt}
        width={3000}
        height={1500}
        sizes="(min-width: 1024px) 1024px, 100vw"
        loading="eager"
        fetchPriority="high"
        className="w-full rounded-xl"
      />
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{home.title}</h1>
        <p className="max-w-prose text-muted-foreground">{home.intro}</p>
        <Button asChild className="h-11 px-6">
          <LocalizedLink href="/products">{home.shopAll}</LocalizedLink>
        </Button>
      </div>
    </section>
  );
}
