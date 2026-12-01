import { getDictionary } from "@/lib/i18n/dictionary";

// The first thing a keyboard user reaches when they press Tab. Without it, they would have
// to Tab through the whole header on every page before getting to the content.
// It is hidden until it has focus, then shows at the top of the screen.
export async function SkipLink() {
  const { common } = await getDictionary();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-[100] focus:flex focus:h-11 focus:items-center focus:rounded-md focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-primary-foreground"
    >
      {common.skipToContent}
    </a>
  );
}
