"use client";

import { useState } from "react";

import { useDictionary } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

// Three ways a page can fail, one button each, so the reporter can be tried without editing code.
// Harmless on a real site: each one only sends a small report to our own /api/errors.
export function DebugPanel() {
  const { debug } = useDictionary().monitoring;
  const [crashOnRender, setCrashOnRender] = useState(false);
  const [message, setMessage] = useState("");

  // Throwing while drawing is what an error boundary exists for: app/[lang]/error.tsx
  // takes over this page and reports it.
  if (crashOnRender) {
    throw new Error("Test error: this component threw while drawing");
  }

  function throwInClickHandler() {
    setMessage(debug.sent);
    // An error boundary does not see errors in event handlers. The window listener does.
    throw new Error("Test error: this click handler threw");
  }

  function rejectWithoutCatch() {
    setMessage(debug.sent);
    // Nothing awaits or catches this promise, so the browser calls it "unhandled".
    void Promise.reject(new Error("Test error: this promise was rejected"));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="h-11" onClick={() => setCrashOnRender(true)}>
          {debug.render}
        </Button>
        <Button
          variant="outline"
          className="h-11"
          onClick={throwInClickHandler}
        >
          {debug.event}
        </Button>
        <Button variant="outline" className="h-11" onClick={rejectWithoutCatch}>
          {debug.promise}
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
