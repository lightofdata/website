import { test, expect } from "@playwright/test";

// The main page links straight to the Time Tracker site (#69), not to the
// redirect stubs: the stubs are for links outside this repo.

const NEW_SITE = "https://timetracker.lightofdata.earth";

const cardLinks = [
  { text: "Product Page", href: `${NEW_SITE}/` },
  { text: "Privacy Policy", href: `${NEW_SITE}/privacy/` },
  { text: "Terms of Use", href: `${NEW_SITE}/terms/` },
  { text: "Delete Your Account", href: `${NEW_SITE}/delete-account/` },
  { text: "Support & FAQ", href: `${NEW_SITE}/support/` },
];

test.describe("Time Tracker links on the main page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  for (const { text, href } of cardLinks) {
    test(`project card: ${text}`, async ({ page }) => {
      const link = page
        .locator("#projects .service")
        .filter({ hasText: "Time Tracker" })
        .getByRole("link", { name: text });
      await expect(link).toHaveAttribute("href", href);
    });
  }

  test("footer: Time Tracker Privacy", async ({ page }) => {
    const link = page
      .locator(".footer")
      .getByRole("link", { name: "Time Tracker Privacy" });
    await expect(link).toHaveAttribute("href", `${NEW_SITE}/privacy/`);
  });

  test("no link points at a stub", async ({ page }) => {
    // The stubs only: this site's time-tracker*.html, relative or absolute.
    const stub =
      /^(?:\.?\/|https:\/\/lightofdata\.earth\/)?time-tracker[\w-]*\.html(?:[?#]|$)/;
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs.filter((href) => stub.test(href))).toEqual([]);
  });
});
