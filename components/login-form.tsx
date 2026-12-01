"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorNotice } from "@/components/error-notice";
import { useDictionary, useLocale } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localizeHref } from "@/lib/i18n/href";
import { useSessionStore } from "@/lib/session-store";

export function LoginForm() {
  const router = useRouter();
  const locale = useLocale();
  const { login } = useDictionary().account;
  const logIn = useSessionStore((state) => state.logIn);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<unknown>();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);

    setSending(true);
    setError(undefined);
    try {
      await logIn(String(data.get("email")), String(data.get("password")));
      toast.success(login.success);
      // The home page of the same language, not the bare "/".
      router.push(localizeHref(locale, "/"));
    } catch (caught) {
      setError(caught);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="login-email">{login.emailLabel}</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="username"
          required
          className="h-11"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="login-password">{login.passwordLabel}</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          className="h-11"
        />
      </div>
      {error !== undefined && !sending && <ErrorNotice error={error} />}
      <Button type="submit" className="h-11" disabled={sending}>
        {sending ? login.submitting : login.submit}
      </Button>
    </form>
  );
}
