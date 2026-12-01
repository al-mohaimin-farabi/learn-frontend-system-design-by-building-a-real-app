"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorNotice } from "@/components/error-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSessionStore } from "@/lib/session-store";

export function LoginForm() {
  const router = useRouter();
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
      toast.success("You are logged in.");
      router.push("/");
    } catch (caught) {
      setError(caught);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="h-11"
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11"
        />
      </div>
      {error !== undefined && !sending && <ErrorNotice error={error} />}
      <Button type="submit" className="h-11" disabled={sending}>
        {sending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
