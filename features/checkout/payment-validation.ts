// Checks the payment form. The server must check again: this is only to help the person
// fix a mistake before anything is sent.
//
// It answers codes ("expiryFormat"), not sentences. The words depend on the language, so the
// form looks each code up in the visitor's dictionary (checkout.payment.errors).

export type PaymentFields = { cardNumber: string; expiry: string; cvc: string };

export type PaymentErrorCode =
  "cardNumber" | "expiryFormat" | "expiryMonth" | "expiryExpired" | "cvc";

export type PaymentErrors = Partial<
  Record<keyof PaymentFields, PaymentErrorCode>
>;

// A keyboard set to Arabic types ٠١٢٣٤٥٦٧٨٩, and \d in a regular expression only matches 0-9.
// Turning them into plain digits first means those visitors are not told their number is wrong.
function toPlainDigits(text: string) {
  return text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

export function validatePayment(
  fields: PaymentFields,
  now = new Date(),
): PaymentErrors {
  const errors: PaymentErrors = {};

  // People type spaces and dashes between groups, so only the digits count.
  const cardDigits = toPlainDigits(fields.cardNumber).replace(/[\s-]/g, "");
  if (!/^\d{12,19}$/.test(cardDigits)) {
    errors.cardNumber = "cardNumber";
  }

  const expiry = toPlainDigits(fields.expiry).match(
    /^\s*(\d{1,2})\s*\/\s*(\d{2})\s*$/,
  );
  if (!expiry) {
    errors.expiry = "expiryFormat";
  } else {
    const month = Number(expiry[1]);
    const year = 2000 + Number(expiry[2]);
    // A card works until the end of its expiry month.
    const startOfNextMonth = new Date(year, month, 1);
    if (month < 1 || month > 12) {
      errors.expiry = "expiryMonth";
    } else if (startOfNextMonth <= now) {
      errors.expiry = "expiryExpired";
    }
  }

  if (!/^\d{3,4}$/.test(toPlainDigits(fields.cvc).trim())) {
    errors.cvc = "cvc";
  }

  return errors;
}
