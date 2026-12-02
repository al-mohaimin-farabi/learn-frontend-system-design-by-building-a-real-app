import { type Page, expect, test } from "@playwright/test";

// A card that has not expired, so the test does not start failing in some future year.
const GOOD_EXPIRY = "12 / 49";
const GOOD_CVC = "123";
const DECLINED_CARD = "4000 0000 0000 0002";

// The shopper's path up to the cart: find a product, add it, open the cart.
// Locators are roles and names (what a person sees or a screen reader says), never CSS classes,
// so a restyle does not break the test and a missing label does.
async function putToteBagInCart(page: Page) {
  await page.goto("/en/products");
  await page.getByRole("link", { name: /Canvas Tote Bag/ }).click();

  await page.getByRole("button", { name: "Add to cart" }).click();
  // The header link says how many items there are: it only changes once the click worked.
  const cartLink = page.getByRole("link", { name: "Cart, 1 item" });
  await expect(cartLink).toBeVisible();

  await cartLink.click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  // The remove button names its product, so it proves the right line is in the cart (the
  // name itself also appears on the page that is being left).
  await expect(
    page.getByRole("button", { name: "Remove Canvas Tote Bag from your cart" }),
  ).toBeVisible();
}

async function fillPaymentForm(page: Page, cardNumber: string) {
  await page.getByLabel("Card number").fill(cardNumber);
  await page.getByLabel("Expiry").fill(GOOD_EXPIRY);
  await page.getByLabel("CVC").fill(GOOD_CVC);
  await page.getByRole("button", { name: "Pay now" }).click();
}

// Two checkouts exist behind a feature flag (chapter 8). Both must work, so every test below
// runs once for each. "classic" is what a visitor gets with the flag off, by following the
// links. "single-page" needs the address override, which the test server allows.
const checkouts = [
  {
    name: "classic checkout",
    async open(page: Page) {
      await page.getByRole("link", { name: "Checkout" }).click();
      await expect(page.locator("[data-checkout='classic']")).toBeVisible();
      await page.getByRole("button", { name: "Continue to payment" }).click();
    },
  },
  {
    name: "single-page checkout",
    async open(page: Page) {
      // The cart lives in localStorage, so it survives this full page load.
      await page.goto("/en/checkout?flag.newCheckout=on");
      await expect(page.locator("[data-checkout='single-page']")).toBeVisible();
    },
  },
];

for (const checkout of checkouts) {
  test.describe(checkout.name, () => {
    test("a shopper buys a tote bag and sees the thank-you page", async ({
      page,
    }) => {
      await putToteBagInCart(page);
      await checkout.open(page);

      await fillPaymentForm(page, "4242 4242 4242 4242");

      await expect(
        page.getByRole("heading", { name: "Thank you!" }),
      ).toBeVisible();
      await expect(page.getByText(/Your order .+ is placed/)).toBeVisible();
      // The order is paid, so the cart is empty again.
      await expect(
        page.getByRole("link", { name: "Cart, 0 items" }),
      ).toBeVisible();
    });

    test("a declined card shows an error that is announced, and keeps the cart", async ({
      page,
    }) => {
      await putToteBagInCart(page);
      await checkout.open(page);

      await fillPaymentForm(page, DECLINED_CARD);

      // role="alert" is what makes a screen reader read the message out at once. Next.js has
      // an alert of its own for page changes, so the test picks ours by its words.
      const declined = page
        .getByRole("alert")
        .filter({ hasText: "Your card was declined." });
      await expect(declined).toBeVisible();
      // The shopper can try again, and nothing was lost.
      await expect(
        page.getByRole("button", { name: "Try again" }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Cart, 1 item" }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Thank you!" }),
      ).toHaveCount(0);
    });
  });
}
