"use client";

import { useState } from "react";
import { toast } from "sonner";

import { ErrorNotice } from "@/components/error-notice";
import { useDictionary } from "@/components/i18n-provider";
import { LocalizedLink } from "@/components/localized-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchJson } from "@/lib/fetch-json";
import {
  type SessionUser,
  csrfHeaders,
  useSessionStore,
} from "@/lib/session-store";

// Shows the account email and lets the person change it.
export function EmailForm() {
  const { account } = useDictionary().account;
  const user = useSessionStore((state) => state.user);
  const csrfToken = useSessionStore((state) => state.csrfToken);
  const refresh = useSessionStore((state) => state.refresh);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<unknown>();

  // This only decides what to show. Anyone can open this page and skip the check, so
  // the server checks the session again on every change.
  if (user === undefined) return null;
  if (user === null) {
    return (
      <p className="text-sm">
        <LocalizedLink href="/login" className="underline underline-offset-4">
          {account.loginLink}
        </LocalizedLink>
        {account.loginAfter}
      </p>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);

    setSending(true);
    setError(undefined);
    try {
      // No retries: a change is not repeated without the person asking.
      await fetchJson<{ user: SessionUser }>("/api/account/email", {
        method: "POST",
        headers: csrfHeaders(csrfToken),
        json: { email: data.get("email") },
      });
      await refresh();
      form.reset();
      toast.success(account.changed);
    } catch (caught) {
      setError(caught);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm">
        {account.emailIsBefore}
        {/* bdi keeps the address in one piece inside a sentence that reads the other way. */}
        <bdi>
          <strong>{user.email}</strong>
        </bdi>
        {account.emailIsAfter}
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="new-email">{account.newEmailLabel}</Label>
          <Input
            id="new-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            className="h-11"
          />
        </div>
        {error !== undefined && !sending && <ErrorNotice error={error} />}
        <Button type="submit" className="h-11" disabled={sending}>
          {sending ? account.saving : account.submit}
        </Button>
      </form>
    </div>
  );
}
