"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { useDictionary } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { describeErrorAsSentence } from "@/lib/describe-error";
import { useSessionStore } from "@/lib/session-store";

// "Log in" or "Sam · Log out", in the header, in the visitor's language. The server decides
// who is logged in: this only shows the answer.
export function AccountMenu() {
  const dictionary = useDictionary();
  const user = useSessionStore((state) => state.user);
  const refresh = useSessionStore((state) => state.refresh);
  const logOut = useSessionStore((state) => state.logOut);

  // Who is logged in is known only to the server, and only after the page is open, so
  // it is asked once here. Nothing to clean up: it is a single request.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function handleLogOut() {
    try {
      await logOut();
      toast.success(dictionary.common.account.loggedOut);
    } catch (error) {
      toast.error(describeErrorAsSentence(error, dictionary.errors));
    }
  }

  // Reserve the space while we don't know yet, so the header does not jump.
  if (user === undefined) return <span className="h-11 w-20" aria-hidden />;

  if (user === null) {
    return (
      <LocalizedLink
        href="/login"
        className="flex h-11 items-center rounded-lg px-2 text-sm font-medium hover:bg-muted"
      >
        {dictionary.common.account.login}
      </LocalizedLink>
    );
  }

  return (
    <span className="flex items-center gap-1 text-sm">
      <LocalizedLink
        href="/account"
        className="flex h-11 items-center rounded-lg px-2 font-medium hover:bg-muted"
      >
        {user.name}
      </LocalizedLink>
      <Button variant="ghost" className="h-11 px-2" onClick={handleLogOut}>
        {dictionary.common.account.logout}
      </Button>
    </span>
  );
}
