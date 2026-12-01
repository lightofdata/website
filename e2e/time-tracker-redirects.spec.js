import { test, expect } from "@playwright/test";

// The Time Tracker pages moved to https://timetracker.lightofdata.earth (#69).
// The old URLs stay as redirect stubs, because installed app versions and old
// store listings link to them. GitHub Pages cannot redirect on the server, so
// each stub redirects three ways: a script that keeps the #anchor, a meta
// refresh for browsers without script, and a plain link as the last resort.

const NEW_SITE = "https://timetracker.lightofdata.earth";

const stubs = [
  { old: "/time-tracker.html", target: `${NEW_SITE}/` },
  { old: "/time-tracker-support.html", target: `${NEW_SITE}/support/` },
  { old: "/time-tracker-privacy.html", target: `${NEW_SITE}/privacy/` },
  { old: "/time-tracker-terms.html", target: `${NEW_SITE}/terms/` },
  {
    old: "/time-tracker-delete-account.html",
    target: `${NEW_SITE}/delete-account/`,
  },
];

// Answer every request to the new site locally, so the tests neither depend
// on it being up nor load it.
async function stubNewSite(page) {
  await page.route(`${NEW_SITE}/**`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>new site</title>",
    })
  );
}

for (const { old, target } of stubs) {
  test.describe(`${old} stub`, () => {
    test("points every fallback at the new page", async ({ request }) => {
      const response = await request.get(old);
      expect(response.ok()).toBe(true);
      // Prettier wraps attributes across lines; compare on single spaces.
      const html = (await response.text()).replace(/\s+/g, " ");

      expect(html).toContain(`<link rel="canonical" href="${target}"`);
      expect(html).toContain(`http-equiv="refresh" content="0; url=${target}"`);
      expect(html).toContain('<meta name="robots" content="noindex"');
      expect(html).toContain(`<a href="${target}"`);
    });

    test("redirects to the new page", async ({ page }) => {
      await stubNewSite(page);
      await page.goto(old);
      await expect(page).toHaveURL(target);
    });

    test("keeps the #anchor", async ({ page }) => {
      await stubNewSite(page);
      await page.goto(`${old}#some-section`);
      await expect(page).toHaveURL(`${target}#some-section`);
    });
  });
}
