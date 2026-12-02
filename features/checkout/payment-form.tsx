"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { useDictionary, useLocale } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { focusOnMount } from "@/lib/focus";
import { plural } from "@/lib/i18n/message";

import {
  type PaymentErrors,
  type PaymentFields,
  validatePayment,
} from "./payment-validation";

// One labelled input. The label is tied to the input, and so are the hint and the error,
// so a screen reader says "Card number, edit text, invalid entry, Enter the card number...".
function PaymentField({
  name,
  label,
  error,
  errorPrefix,
  hint,
  processing,
  ...inputProps
}: {
  name: keyof PaymentFields;
  label: string;
  error?: string;
  errorPrefix: string;
  hint?: string;
  processing: boolean;
} & React.ComponentProps<typeof Input>) {
  const id = `payment-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        className="h-11"
        // Card numbers, dates and codes are digits, read left to right in every language.
        dir="ltr"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        // Read-only, not disabled: a disabled field would drop the keyboard focus.
        readOnly={processing}
        {...inputProps}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          <span className="sr-only">{errorPrefix} </span>
          {error}
        </p>
      )}
    </div>
  );
}

// The payment step is only needed by people who reach it, so it is its own
// file: the browser downloads it when "Continue to payment" is pressed,
// not with the rest of the checkout page.
export default function PaymentForm({
  moveFocus = true,
  processing,
  errorMessage,
  onPay,
}: {
  // The form moves focus to its heading when it appears, because a person just pressed
  // "Continue" and should hear where they are. A form that is there from the start must not.
  moveFocus?: boolean;
  processing: boolean;
  errorMessage?: string;
  onPay: (cardNumber: string) => void;
}) {
  const text = useDictionary().checkout.payment;
  const locale = useLocale();
  const [errors, setErrors] = useState<PaymentErrors>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const errorEntries = Object.entries(errors) as [
    keyof PaymentFields,
    NonNullable<PaymentErrors[keyof PaymentFields]>,
  ][];

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (processing) return;

    const data = new FormData(event.currentTarget);
    const fields: PaymentFields = {
      cardNumber: String(data.get("cardNumber") ?? ""),
      expiry: String(data.get("expiry") ?? ""),
      cvc: String(data.get("cvc") ?? ""),
    };
    const found = validatePayment(fields);

    // flushSync draws the error summary now, so it exists when focus moves to it below.
    flushSync(() => setErrors(found));
    if (Object.keys(found).length > 0) {
      summaryRef.current?.focus();
      return;
    }
    onPay(fields.cardNumber);
  }

  // The validation answers a code, and the words for it come from the visitor's language.
  const messageFor = (code: keyof typeof text.errors) => text.errors[code];

  return (
    // noValidate: the browser's own pop-up bubbles are inconsistent and are not announced
    // the same way everywhere. The messages below are the same for everybody.
    <form onSubmit={submit} noValidate className="space-y-3">
      <h2
        ref={moveFocus ? focusOnMount : undefined}
        tabIndex={-1}
        className="text-lg font-semibold focus:outline-none"
      >
        {text.heading}
      </h2>

      {errorEntries.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="payment-errors-title"
          className="space-y-1 rounded-lg border border-destructive/40 p-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <p
            id="payment-errors-title"
            className="font-semibold text-destructive"
          >
            {/* One problem or three: the language decides the form of the sentence. */}
            {plural(locale, text.summary, errorEntries.length)}
          </p>
          <ul className="list-disc space-y-1 ps-5">
            {errorEntries.map(([name, code]) => (
              <li key={name}>
                {/* A link to the field, so the person can jump straight to it. */}
                <a
                  href={`#payment-${name}`}
                  className="underline underline-offset-4"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById(`payment-${name}`)?.focus();
                  }}
                >
                  {messageFor(code)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <PaymentField
        name="cardNumber"
        label={text.cardNumber}
        error={errors.cardNumber && messageFor(errors.cardNumber)}
        errorPrefix={text.errorPrefix}
        hint={text.cardNumberHint}
        processing={processing}
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder={text.cardNumberPlaceholder}
      />
      <div className="grid grid-cols-2 gap-3">
        <PaymentField
          name="expiry"
          label={text.expiry}
          error={errors.expiry && messageFor(errors.expiry)}
          errorPrefix={text.errorPrefix}
          processing={processing}
          autoComplete="cc-exp"
          placeholder={text.expiryPlaceholder}
        />
        <PaymentField
          name="cvc"
          label={text.cvc}
          error={errors.cvc && messageFor(errors.cvc)}
          errorPrefix={text.errorPrefix}
          processing={processing}
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={text.cvcPlaceholder}
        />
      </div>

      {/* Says "Processing" aloud to a screen reader. The region is always on the page,
          because a region added together with its text is often not announced. */}
      <p role="status" className="sr-only">
        {processing ? text.processingAnnouncement : ""}
      </p>
      {errorMessage && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorMessage}
        </p>
      )}
      {/* aria-disabled, not disabled: a button that becomes disabled while it has focus
          makes the keyboard focus jump to the top of the page. */}
      <Button
        type="submit"
        className="h-11 w-full aria-disabled:pointer-events-none aria-disabled:opacity-50"
        aria-disabled={processing}
      >
        {processing
          ? text.processing
          : errorMessage
            ? text.tryAgain
            : text.payNow}
      </Button>
    </form>
  );
}
