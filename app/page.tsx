import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* The hero is the biggest thing on screen: fetch it first, never lazily. */}
      <Image
        src="/images/hero.jpg"
        alt="A desk plant, a coffee mug, a lamp and a tote bag on a wooden shelf"
        width={3000}
        height={1500}
        sizes="(min-width: 1024px) 1024px, 100vw"
        loading="eager"
        fetchPriority="high"
        className="w-full rounded-xl"
      />
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          Small things for a calmer desk
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Mugs, plants, notebooks and bags, picked by people who work at a desk
          all day.
        </p>
        <Button asChild className="h-11 px-6">
          <Link href="/products">Shop all products</Link>
        </Button>
      </div>
    </div>
  );
}
