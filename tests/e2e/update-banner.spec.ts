import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { UPDATE_NOTICE } from "../../constants/site";
import { LOCALES } from "../../i18n/locales";
import { blockDisqus } from "./support/disqus";
import { acceptCookiesButton, cookieBanner } from "./support/home";
import { lp } from "./support/locale-path";

// Update notice, banner mode (docs/architecture.md → Update notice): the published deploy is faked
// by answering /version.json. The blocking mode is covered by tests/unit/update-banner.test.tsx.

const bar = (page: Page) => page.locator(".update-bar");
const refresh = (page: Page) => bar(page).getByRole("button");
let running = "";

/** The page never gets larger than the screen (desktop: nor taller, the panels scroll inside). */
async function expectNoOverflow(page: Page) {
    const extra = await page.evaluate(() => {
        const { scrollWidth, clientWidth, scrollHeight, clientHeight } = document.documentElement;
        return { x: scrollWidth - clientWidth, y: clientWidth >= 1024 ? scrollHeight - clientHeight : 0 };
    });
    expect(extra).toEqual({ x: 0, y: 0 });
}
/** Status bar: copyright, links, button and version on one line, in this order, without overlap. */
async function expectOneLine(page: Page) {
    const boxes = await page
        .locator(
            ".ide-statusbar__meta, .ide-statusbar__links > *, .update-bar__text, .update-bar button, .ide-statusbar__version",
        )
        .evaluateAll((els) =>
            els
                .map((el) => el.getBoundingClientRect())
                .filter((r) => r.width > 1) // the clipped sentence
                .map((r) => ({ left: r.left, right: r.right, middle: r.top + r.height / 2 })),
        );
    expect(boxes.length).toBeGreaterThan(4);
    boxes.forEach((box, i) => {
        expect(box.left).toBeGreaterThanOrEqual(i === 0 ? 0 : boxes[i - 1].right - 0.5);
        expect(Math.abs(box.middle - boxes[0].middle)).toBeLessThan(2);
    });
    expect(boxes.at(-1)!.right).toBeLessThanOrEqual(page.viewportSize()!.width);
}

/** Fakes the published deploy; the returned object changes it and counts the requests. */
async function publish(page: Page, deployId: string) {
    const published = { deployId, requests: 0 };
    await page.route("**/version.json", (route) => {
        published.requests += 1;
        return route.fulfill({ json: { deployId: published.deployId, modules: {} } });
    });
    return published;
}
async function open(page: Page) {
    await page.goto(lp("en", "/"));
    await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
}
const interact = (page: Page) => page.locator("h1").click();
/** Returning to the tab checks at once; a click only does 5 minutes after the page load. */
const comeBack = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

test.describe("Update notice", () => {
    test.skip(UPDATE_NOTICE !== "banner", "this site does not use the banner mode (UPDATE_NOTICE)");
    test.beforeEach(async ({ page, request }) => {
        running = (await (await request.get("/version.json")).json()).deployId;
        test.skip(running === "local", "the server was started without DEPLOY_ID: update checks are off");
        await blockDisqus(page);
    });

    test("an idle visitor triggers no request; interactions check at most every 5 minutes", async ({ page }) => {
        const published = await publish(page, running);
        await page.clock.install();
        await open(page);
        await interact(page); // a page just loaded is up to date
        await page.clock.runFor(60 * 60_000);
        expect(published.requests).toBe(0);
        await interact(page);
        await expect.poll(() => published.requests).toBe(1);
        await page.clock.runFor(4 * 60_000);
        await interact(page);
        await page.keyboard.press("Shift");
        expect(published.requests).toBe(1);
        await expect(bar(page)).toHaveCount(0);
        published.deployId = "other-deploy";
        await page.clock.runFor(61_000);
        await page.keyboard.press("Shift");
        await expect(bar(page)).toBeVisible();
        expect(published.requests).toBe(2);
    });

    test("the button loads the new version and the bar does not come back", async ({ page }) => {
        const published = await publish(page, "other-deploy");
        await open(page);
        await comeBack(page);
        await expect(bar(page)).toContainText("A new version is available.");
        await page.evaluate(() => document.documentElement.setAttribute("data-old-tab", ""));
        published.deployId = running;
        // ezjsdev: on a small screen the cookie banner covers the notice until the visitor chooses.
        if (await cookieBanner(page).isVisible()) await acceptCookiesButton(page).click();
        await bar(page).getByRole("button", { name: "Refresh" }).click();
        await expect(page.locator("html[data-old-tab]")).toHaveCount(0);
        await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
        const before = published.requests;
        await comeBack(page);
        await expect.poll(() => published.requests).toBeGreaterThan(before);
        await expect(bar(page)).toHaveCount(0);
    });

    test("returning to the tab checks; a failed check shows nothing", async ({ page }) => {
        let requests = 0;
        await page.route("**/version.json", (route) => {
            requests += 1;
            return requests === 1 ? route.abort() : route.fulfill({ json: { deployId: "other-deploy" } });
        });
        await open(page);
        await comeBack(page);
        await expect.poll(() => requests).toBe(1);
        await expect(bar(page)).toHaveCount(0);
        await comeBack(page);
        await expect(bar(page)).toBeVisible();
    });

    test("no hydration error with the notice mounted", async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (m) => {
            if (m.type() === "error" && /hydrat|#418|#423|#425/i.test(m.text())) errors.push(m.text());
        });
        page.on("pageerror", (e) => errors.push(e.message));
        await publish(page, "other-deploy");
        await open(page);
        await comeBack(page);
        await expect(bar(page)).toBeVisible();
        expect(errors).toEqual([]);
    });

    // ezjsdev: the notice lives in the status bar (components/site/ide/IdeShell.tsx, styles/layout/ide.css).
    // >= 64rem it is part of the bar; below, a bar fixed at the bottom of the screen.
    for (const theme of ["dark", "light"] as const) {
        for (const width of [375, 1024, 1280]) {
            test(`${theme}, ${width}px: accessible, in the status bar, usable after the cookie choice`, async ({
                page,
            }) => {
                await page.emulateMedia({ colorScheme: theme });
                await page.setViewportSize({ width, height: 800 });
                await publish(page, "other-deploy");
                await open(page);
                const status = page.getByRole("contentinfo");
                // The live region is there, empty, before the message arrives.
                await expect(status.locator('.update-bar-region[role="status"]')).toBeEmpty();
                const before = (await status.boundingBox())!;
                await comeBack(page);
                await expect(bar(page)).toBeVisible();
                await expect(status.getByRole("status")).toContainText("A new version is available.");
                await expectNoOverflow(page);
                if (width >= 1024) {
                    // The bar keeps its height and its place at the bottom of the screen.
                    expect(await status.boundingBox()).toEqual(before);
                    expect(before.y + before.height).toBeCloseTo(800, 0);
                    await expectOneLine(page);
                    // Not enough room for the sentence at 1024px: clipped, still read (asserted above).
                    const text = (await bar(page).locator(".update-bar__text").boundingBox())!;
                    if (width === 1024) expect(text.width).toBeLessThanOrEqual(1);
                    else expect(text.width).toBeGreaterThan(100);
                }
                // The cookie banner may cover the notice, but only until the visitor chooses.
                if (await cookieBanner(page).isVisible()) await acceptCookiesButton(page).click();
                await expect(cookieBanner(page)).toBeHidden();
                await expect(refresh(page)).toBeInViewport({ ratio: 1 });
                await refresh(page).click({ trial: true });
                const { violations } = await new AxeBuilder({ page })
                    .include(".ide-statusbar")
                    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                    .analyze();
                expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.failureSummary}`)).toEqual([]);
            });
        }
    }

    for (const locale of LOCALES) {
        test(`${locale}: the status bar holds on one line at 1024, 1264 and 1280px, whatever the font`, async ({
            page,
        }) => {
            await publish(page, "other-deploy");
            await page.setViewportSize({ width: 1024, height: 800 });
            await page.goto(lp(locale, "/"));
            await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
            const height = (await page.getByRole("contentinfo").boundingBox())!.height;
            for (const width of [1280, 1024]) {
                await page.setViewportSize({ width, height: 800 });
                await expectNoOverflow(page);
                await expectOneLine(page);
            }
            await comeBack(page);
            await expect(bar(page)).toBeVisible();
            for (const width of [1024, 1263, 1264, 1280, 1311, 1312]) {
                await page.setViewportSize({ width, height: 800 });
                await expectNoOverflow(page);
                await expectOneLine(page);
                expect((await page.getByRole("contentinfo").boundingBox())!.height).toBe(height);
            }
            // A wide system font (DejaVu Sans on Linux, Verdana on Windows and macOS).
            await page.addStyleTag({ content: '.ide-statusbar * { font-family: "DejaVu Sans", Verdana !important; }' });
            for (const width of [1024, 1264, 1312]) {
                await page.setViewportSize({ width, height: 800 });
                await expectNoOverflow(page);
                await expectOneLine(page);
            }
        });
    }

    test("mobile: fixed at the bottom without scrolling, the last links stay reachable, reloads", async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        const published = await publish(page, "other-deploy");
        await open(page);
        if (await cookieBanner(page).isVisible()) await acceptCookiesButton(page).click();
        await comeBack(page);
        await expect(refresh(page)).toBeInViewport({ ratio: 1 });
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        const button = (await refresh(page).boundingBox())!;
        expect(button.height).toBeGreaterThanOrEqual(44);
        const box = (await bar(page).boundingBox())!;
        expect(box.y + box.height).toBeCloseTo(700, 0);

        // End of the page: every item of the status bar is above the fixed notice.
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
        const items = page.locator(".ide-statusbar__meta, .ide-statusbar__links > *, .ide-statusbar__version");
        for (const item of await items.all()) {
            const { y, height } = (await item.boundingBox())!;
            expect(y).toBeGreaterThan(0);
            expect(y + height).toBeLessThanOrEqual(box.y);
        }

        await page.evaluate(() => document.documentElement.setAttribute("data-old-tab", ""));
        published.deployId = running;
        await refresh(page).click();
        await expect(page.locator("html[data-old-tab]")).toHaveCount(0);
    });

    test("mobile: an update found under the open explorer waits for it to close", async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        const published = await publish(page, "other-deploy");
        await open(page);
        // The check runs with the drawer open: the status bar is inert from then on.
        await page.locator(".ide-titlebar__menu").click();
        await expect(page.locator(".ide-statusbar")).toHaveAttribute("inert");
        await comeBack(page);
        await expect.poll(() => published.requests).toBe(1);
        await expect(page.locator(".ide-statusbar")).toHaveAttribute("inert");
        await expect(bar(page)).toHaveCount(0);
        await page.keyboard.press("Escape");
        await expect(bar(page)).toBeVisible();
        await expect(page.locator(".ide-titlebar__menu")).toBeFocused();
    });
});

test.describe("Update notice, touch screen", () => {
    test.use({ hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 } });
    test("the button is as tall as a finger and the bar does not grow", async ({ page }) => {
        test.skip(UPDATE_NOTICE !== "banner", "this site does not use the banner mode (UPDATE_NOTICE)");
        await blockDisqus(page);
        await publish(page, "other-deploy");
        await open(page);
        test.skip(
            (await (await page.request.get("/version.json")).json()).deployId === "local",
            "the server was started without DEPLOY_ID: update checks are off",
        );
        const before = await page.getByRole("contentinfo").boundingBox();
        await comeBack(page);
        await expect(bar(page)).toBeVisible();
        expect((await refresh(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const version = (await page.locator("a.ide-statusbar__version").boundingBox())!;
        expect(version.height).toBeGreaterThanOrEqual(44);
        expect(await page.getByRole("contentinfo").boundingBox()).toEqual(before);
        await expectNoOverflow(page);
    });
});
