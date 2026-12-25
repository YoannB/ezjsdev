import { expect, test, type Page } from "@playwright/test";
import { ARTICLES_ENABLED } from "../../constants/site";
import { blockDisqus } from "./support/disqus";
import { acceptCookiesButton, cookieBanner } from "./support/home";

// EZJSDEV — the outline follows the section being read (components/site/ide/use-follow-active.ts):
// on a long article the active entry stays in view inside the preview panel, and nothing else
// than that panel is scrolled.
const ARTICLE = "/fr/articles/qwen-4-en-local-un-site-derive-d-axons";

const panel = (page: Page) => page.locator("#ide-preview .ide-panel__body");
const links = (page: Page) => panel(page).locator(".ide-outline__link");
const current = (page: Page) => panel(page).locator('[aria-current="location"]');
const panelTop = (page: Page) => panel(page).evaluate((el) => el.scrollTop);

async function open(page: Page) {
    await blockDisqus(page);
    await page.goto(ARTICLE);
    await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
    if (await cookieBanner(page).isVisible()) {
        await acceptCookiesButton(page).click();
        await expect(cookieBanner(page)).toBeHidden();
    }
}

/** Scrolls the editor to a fraction of its range, without any pointer over the outline. */
const scrollEditor = (page: Page, fraction: number) =>
    page.locator("#main").evaluate((el, f) => {
        el.scrollTo({ top: (el.scrollHeight - el.clientHeight) * f, behavior: "instant" });
    }, fraction);

/** The active entry is entirely inside the panel's view. */
const activeInView = (page: Page) =>
    panel(page).evaluate((el) => {
        const entry = el.querySelector('[aria-current="location"]')?.getBoundingClientRect();
        const view = el.getBoundingClientRect();
        return !!entry && entry.top >= view.top - 1 && entry.bottom <= view.bottom + 1;
    });

test.describe("Outline follows the reading", () => {
    test.skip(!ARTICLES_ENABLED, "articles section disabled (ARTICLES_ENABLED = false)");

    for (const reducedMotion of ["no-preference", "reduce"] as const) {
        test.describe(`desktop, motion: ${reducedMotion}`, () => {
            test.use({ viewport: { width: 1440, height: 600 }, contextOptions: { reducedMotion } });

            test("down to the end, then back up", async ({ page }) => {
                await open(page);
                await expect(links(page).first()).toBeVisible();
                // The outline is longer than its panel (otherwise there is nothing to follow).
                expect(await panel(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(50);

                // From 20%: above, the reader is still in the introduction and no section is active.
                const steps = Array.from({ length: 9 }, (_, i) => (i + 2) / 10);
                for (const step of steps) {
                    await scrollEditor(page, step);
                    await expect.poll(() => activeInView(page)).toBe(true);
                }
                await expect(links(page).last()).toHaveAttribute("aria-current", "location");
                await expect.poll(() => activeInView(page)).toBe(true);
                expect(await panelTop(page)).toBeGreaterThan(0);

                for (const step of steps.toReversed()) {
                    await scrollEditor(page, step);
                    await expect.poll(() => activeInView(page)).toBe(true);
                }
                await scrollEditor(page, 0);
                // Back at the top: the title of the outline is visible again.
                await expect.poll(() => panelTop(page)).toBe(0);
                expect(await page.evaluate(() => window.scrollY)).toBe(0);
            });
        });
    }

    test.describe("desktop", () => {
        test.use({ viewport: { width: 1440, height: 600 }, contextOptions: { reducedMotion: "reduce" } });

        test("the visitor's own scroll of the outline is left alone, even after a click", async ({ page }) => {
            await open(page);
            await scrollEditor(page, 1);
            await expect(links(page).last()).toHaveAttribute("aria-current", "location");
            await expect.poll(() => panelTop(page)).toBeGreaterThan(0);

            await panel(page).hover();
            await page.mouse.wheel(0, -5000);
            await expect.poll(() => panelTop(page)).toBe(0);
            // The editor moves inside the same section: the outline stays where the visitor put it.
            await page.locator("#main").evaluate((el) => el.scrollBy(0, -5));
            await page.waitForTimeout(300);
            await expect(links(page).last()).toHaveAttribute("aria-current", "location");
            expect(await panelTop(page)).toBe(0);

            // A clicked entry stays the active one while the outline is scrolled.
            await links(page).nth(1).click();
            await expect(links(page).nth(1)).toHaveAttribute("aria-current", "location");
            await expect(links(page).nth(1)).toBeFocused();
            await page.mouse.wheel(0, 5000);
            await expect.poll(() => panelTop(page)).toBeGreaterThan(0);
            const top = await panelTop(page);
            await page.waitForTimeout(300);
            await expect(links(page).nth(1)).toHaveAttribute("aria-current", "location");
            expect(await panelTop(page)).toBe(top);
            await expect(links(page).nth(1)).toBeFocused();
        });

        test("unfolding the panel shows the section being read", async ({ page }) => {
            await open(page);
            await page.getByRole("button", { name: "Masquer l'aperçu" }).click();
            await scrollEditor(page, 1);
            await page.getByRole("button", { name: "Afficher l'aperçu" }).click();
            await expect(current(page)).toBeVisible();
            await expect.poll(() => activeInView(page)).toBe(true);
        });
    });

    test.describe("below 64rem", () => {
        test.use({ viewport: { width: 390, height: 844 } });

        for (const state of ["folded", "unfolded"] as const) {
            test(`panel ${state}: the document does not move by itself`, async ({ page }) => {
                await open(page);
                if (state === "unfolded") {
                    await page.getByRole("button", { name: "Afficher l'aperçu" }).click();
                    await expect(links(page).first()).toBeVisible();
                }
                const active = () => current(page).evaluateAll((els) => els[0]?.textContent ?? "");
                const seen = new Set<string>();
                for (const y of [1500, 4000, 7000, 2500]) {
                    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
                    await page.waitForTimeout(400);
                    seen.add(await active());
                    expect(await page.evaluate(() => window.scrollY)).toBe(y);
                    expect(await panelTop(page)).toBe(0);
                }
                // The section being read did change: the outline had something to follow.
                expect(seen.size).toBeGreaterThan(1);
            });
        }
    });
});
