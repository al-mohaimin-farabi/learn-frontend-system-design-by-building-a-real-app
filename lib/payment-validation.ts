// Checks the payment form. The server must check again: this is only to help the person
// fix a mistake before anything is sent.

export type PaymentFields = { cardNumber: string; expiry: string; cvc: string };
export type PaymentErrors = Partial<Record<keyof PaymentFields, string>>;

export function validatePayment(
  fields: PaymentFields,
  now = new Date(),
): PaymentErrors {
  const errors: PaymentErrors = {};

  // People type spaces and dashes between groups, so only the digits count.
  const cardDigits = fields.cardNumber.replace(/[\s-]/g, "");
  if (!/^\d{12,19}$/.test(cardDigits)) {
    errors.cardNumber = "Enter the card number using 12 to 19 digits.";
  }

  const expiry = fields.expiry.match(/^\s*(\d{1,2})\s*\/\s*(\d{2})\s*$/);
  if (!expiry) {
    errors.expiry = "Enter the expiry date as month and year, like 08 / 29.";
  } else {
    const month = Number(expiry[1]);
    const year = 2000 + Number(expiry[2]);
    // A card works until the end of its expiry month.
    const startOfNextMonth = new Date(year, month, 1);
    if (month < 1 || month > 12) {
      errors.expiry = "The month must be from 01 to 12.";
    } else if (startOfNextMonth <= now) {
      errors.expiry = "This card has expired. Check the date.";
    }
  }

  if (!/^\d{3,4}$/.test(fields.cvc.trim())) {
    errors.cvc = "Enter the 3 or 4 digit security code (CVC).";
  }

  return errors;
}
