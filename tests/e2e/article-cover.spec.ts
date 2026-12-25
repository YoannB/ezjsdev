import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ARTICLES_ENABLED } from "../../constants/site";
import { blockDisqus } from "./support/disqus";
import { acceptCookiesButton, cookieBanner } from "./support/home";

// The cover and the images of the body open in a modal (docs/articles.md → Cover image, Images in
// the body). Axons' spec, on a real article of ezjsdev: a cover of 819x767 px (imageFull = the same file),
// body images of the same width. In the IDE shell the page scrolls in the editor from 64rem up.
const ARTICLE = "/fr/articles/tco-2015-round-1-small-polygons";
const DIR = "/articles/tco-2015-round-1-small-polygons";
const FULL = `${DIR}/seed-5-np-1368-n-6-polygonization-180sec.png`;
const FULL_WIDTH = 819;
const BODY_FULL = `${DIR}/smallpolygons-seed1.png`;
const BODY_ALT = "Capture seed 1";

/** The Qwen article: `imageFrame: false`, a 1200x630 cover that opens another file, a portrait infographic. */
const QWEN = {
    article: "/fr/articles/qwen-4-en-local-un-site-derive-d-axons",
    full: "/articles/qwen-atelier/infographie.png",
    fullWidth: 1080,
    body: "/articles/qwen-atelier/maquette-et-site.webp",
    cover: "/articles/qwen-atelier/couverture.png",
    card: "/articles/qwen-atelier/vignette.webp",
};

const cover = (page: Page) => page.getByRole("link", { name: "Agrandir l'image", exact: true });
const bodyImage = (page: Page) => page.getByRole("link", { name: `${BODY_ALT} Agrandir l'image`, exact: true });
const modal = (page: Page) => page.getByRole("dialog", { name: "Image agrandie" });
const fullImage = (page: Page) => modal(page).locator("img");
/** Scroll position of the page: the editor on desktop, the document below 64rem. */
const scrollTop = (page: Page) => page.evaluate(() => window.scrollY + document.querySelector("#main")!.scrollTop);

async function open(page: Page, url: string) {
    await blockDisqus(page);
    await page.goto(url);
    await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
    if (await cookieBanner(page).isVisible()) {
        await acceptCookiesButton(page).click();
        await expect(cookieBanner(page)).toBeHidden();
    }
}

test.describe("Article cover and body images", () => {
    test.skip(!ARTICLES_ENABLED, "articles section disabled (ARTICLES_ENABLED = false)");

    test.describe("with JavaScript", () => {
        test.beforeEach(({ page }) => open(page, ARTICLE));

        const closings: [string, (page: Page) => Promise<void>][] = [
            ["the close button", (page) => modal(page).getByRole("button", { name: "Fermer" }).click()],
            ["Escape", (page) => page.keyboard.press("Escape")],
            ["a click outside", (page) => page.mouse.click(4, 300)],
        ];
        for (const [name, close] of closings) {
            test(`closes with ${name}: same page, same scroll position, focus on the cover`, async ({ page }) => {
                // The cover only partly visible: a plain focus() would scroll it back into view.
                await cover(page).evaluate((el) => {
                    const editor = document.querySelector("#main")!;
                    const by = { top: el.getBoundingClientRect().top + 60, behavior: "instant" } as const;
                    (editor.scrollHeight > editor.clientHeight ? editor : window).scrollBy(by);
                });
                const before = await scrollTop(page);
                expect(before).toBeGreaterThan(0);
                const box = (await cover(page).boundingBox())!;
                await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
                await expect(fullImage(page)).toBeVisible();

                await close(page);
                await expect(modal(page)).toBeHidden();
                await expect(cover(page)).toBeFocused();
                expect(await scrollTop(page)).toBe(before);
                await expect(page).toHaveURL(new RegExp(`${ARTICLE.replace("/fr", "")}$`));
            });
        }

        test("a click on an image of the body opens the modal: the address does not change, the focus comes back", async ({
            page,
        }) => {
            const url = page.url();
            await expect(bodyImage(page)).toHaveAttribute("href", BODY_FULL);
            await bodyImage(page).scrollIntoViewIfNeeded();
            const before = await scrollTop(page);
            expect(before).toBeGreaterThan(0);
            await bodyImage(page).click();
            await expect(modal(page).getByRole("button", { name: "Zoomer" })).toBeVisible();
            await expect(fullImage(page)).toHaveAttribute("src", BODY_FULL);
            await expect(fullImage(page)).toHaveAttribute("alt", BODY_ALT);
            expect(page.url()).toBe(url);
            await page.keyboard.press("Escape");
            await expect(modal(page)).toBeHidden();
            await expect(bodyImage(page)).toBeFocused();
            expect(await scrollTop(page)).toBe(before);
            expect(page.url()).toBe(url);
        });

        test("the outline still lists the headings and scrolls to them after the modal", async ({ page, isMobile }) => {
            test.skip(isMobile, "the preview panel is collapsed on mobile");
            await page.setViewportSize({ width: 1440, height: 900 });
            const links = page.locator("#ide-preview .ide-outline__link");
            await expect(links).toHaveCount(await page.locator("#main :is(h2, h3)").count());
            await bodyImage(page).click();
            await expect(modal(page)).toBeVisible();
            await page.keyboard.press("Escape");
            await expect(modal(page)).toBeHidden();
            await links.last().click();
            await expect(links.last()).toHaveAttribute("aria-current", "location");
            await expect(page.locator("#main :is(h2, h3)").last()).toBeInViewport();
        });

        for (const type of ["png", "svg"]) {
            test(`a body image smaller than the cover is never stretched (${type})`, async ({ page }) => {
                await page.setViewportSize({ width: 1280, height: 800 });
                await page.route("**/small.svg", (route) =>
                    route.fulfill({
                        contentType: "image/svg+xml",
                        body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"></svg>',
                    }),
                );
                const image = bodyImage(page).locator("img");
                await image.scrollIntoViewIfNeeded();
                await image.evaluate(async (img: HTMLImageElement, svg) => {
                    // Without the size sent by the server (an image of another site).
                    img.removeAttribute("width");
                    img.removeAttribute("height");
                    const canvas = Object.assign(document.createElement("canvas"), { width: 300, height: 200 });
                    img.src = svg ? "/small.svg" : canvas.toDataURL("image/png");
                    await img.decode();
                }, type === "svg");
                const box = (await image.boundingBox())!;
                expect(Math.abs(box.width - 300)).toBeLessThanOrEqual(2); // its border
                const text = (await page.locator(".article-body").boundingBox())!;
                expect(box.x + box.width / 2).toBeCloseTo(text.x + text.width / 2, 0);
                const hint = (await bodyImage(page).locator(".article__cover-hint").boundingBox())!;
                expect(box.x + box.width - (hint.x + hint.width)).toBeCloseTo(10, 0);
            });
        }

        test("the images' place is reserved before they load; the cover is whole, centred, 720px at most, never enlarged", async ({
            page,
        }) => {
            await page.setViewportSize({ width: 1920, height: 1000 });
            const image = cover(page).locator("img");
            const loaded = (await image.boundingBox())!;
            const text = (await page.locator(".article-body").boundingBox())!;
            expect(text.width).toBeGreaterThan(loaded.width);
            expect(loaded.width).toBeCloseTo(720, 0);
            expect(loaded.width / loaded.height).toBeCloseTo(819 / 767, 1);
            expect(loaded.x + loaded.width / 2).toBeCloseTo(text.x + text.width / 2, 0);
            const body = bodyImage(page).locator("img");
            await body.scrollIntoViewIfNeeded();
            const bodyLoaded = (await body.boundingBox())!;
            expect(bodyLoaded.height).toBeGreaterThan(300);
            // Same page, neither image ever received: nothing moves when they arrive.
            await page.route(`**${FULL}`, () => undefined);
            await page.route(`**${BODY_FULL}`, () => undefined);
            await page.goto(ARTICLE, { waitUntil: "commit" });
            await expect
                .poll(async () => Math.abs(((await image.boundingBox())?.height ?? 0) - loaded.height))
                .toBeLessThanOrEqual(2);
            const bodyHeight = (await body.boundingBox())!.height;
            expect(Math.abs(bodyHeight - bodyLoaded.height)).toBeLessThanOrEqual(2);
            // A small, almost square cover: neither enlarged nor cropped.
            await image.evaluate((img: HTMLImageElement) => {
                img.width = 300;
                img.height = 310;
            });
            const small = (await image.boundingBox())!;
            expect(small.width).toBeCloseTo(300, 0);
            expect(small.height).toBeGreaterThan(305);
            await page.unrouteAll({ behavior: "ignoreErrors" });
        });

        for (const viewport of [
            { width: 1280, height: 800 },
            { width: 375, height: 700 },
        ]) {
            test(`${viewport.width}px: a body image is centred, as wide as the cover, its hint in the bottom right corner`, async ({
                page,
            }) => {
                await page.setViewportSize(viewport);
                const image = bodyImage(page).locator("img");
                await image.scrollIntoViewIfNeeded();
                const text = (await page.locator(".article-body > p").first().boundingBox())!;
                const expected = (await cover(page).locator("img").boundingBox())!.width;
                await expect.poll(async () => (await image.boundingBox())?.width).toBeCloseTo(expected, 0);
                const frame = (el: Element) => [getComputedStyle(el).border, getComputedStyle(el).borderRadius];
                expect(await image.evaluate(frame)).toEqual(await cover(page).locator("img").evaluate(frame));
                const box = (await image.boundingBox())!;
                expect(box.x + box.width / 2).toBeCloseTo(text.x + text.width / 2, 0);
                const hint = (await bodyImage(page).locator(".article__cover-hint").boundingBox())!;
                expect(box.x + box.width - (hint.x + hint.width)).toBeCloseTo(10, 0);
                expect(box.y + box.height - (hint.y + hint.height)).toBeCloseTo(10, 0);
            });
        }

        test("keyboard: Enter opens, Tab stays inside", async ({ page }) => {
            await cover(page).focus();
            await page.keyboard.press("Enter");
            await expect(modal(page)).toBeVisible();
            for (let i = 0; i < 4; i++) {
                await page.keyboard.press("Tab");
                expect(await modal(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
            }
        });

        test("a Ctrl/Cmd click opens the image in a new tab, not the modal", async ({ page, context }) => {
            const tab = context.waitForEvent("page");
            await cover(page).click({ modifiers: ["ControlOrMeta"] });
            await expect(await tab).toHaveURL(new RegExp(`${FULL}$`));
            await expect(modal(page)).toBeHidden();
        });

        for (const viewport of [
            { width: 375, height: 700 },
            { width: 1280, height: 720 },
        ]) {
            test(`${viewport.width}px: fits the screen, then zooms and scrolls inside the modal`, async ({ page }) => {
                await page.setViewportSize(viewport);
                await cover(page).click();
                const zoom = modal(page).getByRole("button", { name: "Zoomer" });
                await expect(zoom).toBeVisible();
                await expect(fullImage(page)).toBeInViewport({ ratio: 1 });

                // Enlarged: the image's own width, and at least twice the fitted one.
                const fitted = (await fullImage(page).boundingBox())!.width;
                const enlarged = Math.max(FULL_WIDTH, Math.round(fitted * 2));
                await zoom.click();
                expect((await fullImage(page).boundingBox())!.width).toBeCloseTo(enlarged, 0);
                const area = modal(page).getByRole("group");
                const scrolled = await area.evaluate((el) => {
                    el.scrollTo(el.scrollWidth, el.scrollHeight);
                    return { top: el.scrollTop, right: el.getBoundingClientRect().right };
                });
                expect(scrolled.top).toBeGreaterThan(0);
                // Sideways only when the image is wider than the screen.
                expect(await area.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(viewport.width < enlarged);
                expect(scrolled.right).toBeLessThanOrEqual(viewport.width);
                // Neither the page nor the dialog overflows sideways.
                expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
                    viewport.width,
                );

                await modal(page).getByRole("button", { name: "Ajuster à l'écran" }).click();
                await expect(fullImage(page)).toBeInViewport({ ratio: 1 });
            });
        }

        for (const colorScheme of ["dark", "light"] as const) {
            test(`${colorScheme}: axe WCAG 2.1 AA on the open, zoomed modal`, async ({ page }) => {
                await page.emulateMedia({ colorScheme });
                await bodyImage(page).click();
                await modal(page).getByRole("button", { name: "Zoomer" }).click();
                // The fade-in must be over: axe measures the painted contrast.
                await expect(page.locator(".MuiDialog-container")).toHaveCSS("opacity", "1");
                const results = await new AxeBuilder({ page })
                    .include('[role="dialog"]')
                    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
                    .analyze();
                expect(results.violations.map((v) => v.id)).toEqual([]);
            });
        }
    });

    test.describe("Qwen article: cover without frame, larger image in another file", () => {
        const qwenBodyImage = (page: Page) => page.locator(`.article-body a[href="${QWEN.body}"]`);

        test.beforeEach(({ page }) => open(page, QWEN.article));

        test("no frame on the cover and the body image; the body does not link to the infographic", async ({
            page,
        }) => {
            for (const link of [cover(page), qwenBodyImage(page)]) {
                await expect(link.locator("img")).toHaveCSS("border-top-width", "0px");
                await expect(link.locator("img")).toHaveCSS("border-top-left-radius", "0px");
            }
            await expect(page.locator(`.article-body a[href="${QWEN.full}"]`)).toHaveCount(0);
        });

        test("the cards show their own image (imageCard), the article keeps its cover", async ({ page }) => {
            await expect(cover(page).locator("img")).toHaveAttribute("src", QWEN.cover);
            for (const url of ["/fr/articles", "/fr"]) {
                await page.goto(url);
                const card = page.locator(".article-card", { hasText: "Qwen 4 en local" }).locator("img");
                await expect(card).toHaveAttribute("src", QWEN.card);
                await card.scrollIntoViewIfNeeded();
                await expect.poll(() => card.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1000);
            }
        });

        test("the infographic is requested on opening only", async ({ page }) => {
            const requests: string[] = [];
            page.on("request", (r) => requests.push(new URL(r.url()).pathname));
            await page.reload();
            await page.waitForLoadState("load");
            await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
            expect(requests).not.toContain(QWEN.full);
            await cover(page).click();
            await expect(modal(page).getByRole("button", { name: "Zoomer" })).toBeVisible();
            expect(requests).toContain(QWEN.full);
        });

        for (const viewport of [
            { width: 375, height: 700 },
            { width: 1280, height: 720 },
        ]) {
            test(`${viewport.width}px: the portrait infographic fits the screen, then shows at its own size`, async ({
                page,
            }) => {
                await page.setViewportSize(viewport);
                await cover(page).click();
                const zoom = modal(page).getByRole("button", { name: "Zoomer" });
                await expect(zoom).toBeVisible();
                await expect(fullImage(page)).toBeInViewport({ ratio: 1 });
                await zoom.click();
                // Its own pixel size: its small text is readable.
                expect((await fullImage(page).boundingBox())!.width).toBeCloseTo(QWEN.fullWidth, 0);
            });

            test(`${viewport.width}px: the mockup and site image opens in the modal, the address does not change`, async ({
                page,
            }) => {
                await page.setViewportSize(viewport);
                const url = page.url();
                await qwenBodyImage(page).click();
                await expect(modal(page).getByRole("button", { name: "Zoomer" })).toBeVisible();
                await expect(fullImage(page)).toHaveAttribute("src", QWEN.body);
                await expect(fullImage(page)).toBeInViewport({ ratio: 1 });
                await page.keyboard.press("Escape");
                await expect(modal(page)).toBeHidden();
                await expect(qwenBodyImage(page)).toBeFocused();
                expect(page.url()).toBe(url);
            });
        }
    });

    test("a reminder in another language: its image opens in the modal too", async ({ page }) => {
        await open(page, "/en/reminders/grunt-yo-bower-yeoman");
        const url = page.url();
        await page.getByRole("link", { name: "Yo Enlarge the image", exact: true }).click();
        await expect(page.getByRole("dialog").locator("img")).toHaveAttribute("src", "/reminders/yeoman/yo.gif");
        expect(page.url()).toBe(url);
    });

    test.describe("without JavaScript", () => {
        test.use({ javaScriptEnabled: false });

        test("the cover and the body image are plain links to the full image", async ({ page }) => {
            for (const [link, file] of [
                [cover, FULL],
                [bodyImage, BODY_FULL],
            ] as const) {
                await page.goto(ARTICLE);
                await link(page).click();
                await expect(page).toHaveURL(new RegExp(`${file}$`));
            }
        });
    });
});
