import { expect, test } from "@playwright/test";

// These two tests cover what unit tests cannot: the browser really sends the reports
// (sendBeacon), and the server really keeps them.

test("a crash while drawing shows the fallback and is reported with its page", async ({
  page,
  request,
}) => {
  await page.goto("/en/debug");
  await page.getByRole("button", { name: "Crash while drawing" }).click();

  await expect(
    page.getByRole("heading", { name: "Something went wrong" }),
  ).toBeVisible();

  // The beacon is sent in the background, so the list is polled instead of read once.
  await expect
    .poll(async () => {
      const { errors } = await (await request.get("/api/errors")).json();
      return errors.find(
        (error: { message: string }) =>
          error.message === "Test error: this component threw while drawing",
      );
    })
    .toMatchObject({ kind: "render", page: "/en/debug" });

  // "Try again" brings the page back.
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByRole("heading", { name: "Test the error reporter" }),
  ).toBeVisible();
});

test("an error in a click handler is caught by the window listener", async ({
  page,
  request,
}) => {
  await page.goto("/en/debug");
  await page.getByRole("button", { name: "Throw in a click" }).click();

  await expect
    .poll(async () => {
      const { errors } = await (await request.get("/api/errors")).json();
      return errors.find(
        (error: { message: string }) =>
          error.message === "Test error: this click handler threw",
      );
    })
    .toMatchObject({ kind: "event", page: "/en/debug" });
});
