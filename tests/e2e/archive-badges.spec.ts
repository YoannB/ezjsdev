import { expect, test, type Page } from "@playwright/test";
import { blockDisqus } from "./support/disqus";
import { COLLECTION_DEFAULTS } from "../../constants/site";
import { entryStatus, resolveRules } from "../../lib/articles/status";
import { dayIn } from "../../lib/day";
import { acceptCookiesButton, cookieBanner } from "./support/home";

// EZJSDEV archive rules (constants/site.ts → collectionDefaults: { newForDays: 90, archiveBefore:
// "2018-01-01" }): every migrated article (2013–2015) and reminder (2013–2017) is an archive, never
// "New", and the reminders home block is titled as archives. The qwen-atelier (2026-12-23) and
// neural-network-js (2026-11-25) articles are the only non-archived entries: "New" for 90 days, then no
// badge at all. Whether each one is still new is computed with the site's own rule and "today" in the site's time zone (i18n/request.ts
// → timeZone), so the spec keeps passing once the window closes.
const LIVE_ARTICLES = [
    { date: "2026-12-23", title: "Qwen 4 en local : un site dérivé d'Axons, codé sur mon PC de jeu" },
    { date: "2026-11-25", title: "Un réseau de neurones en JavaScript, pas à pas" },
];
const isNew = (article: { date: string; title: string }) =>
    entryStatus(article, resolveRules({}, COLLECTION_DEFAULTS), dayIn(Date.now(), "Europe/Paris")).isNew;

const at = (locale: string, path = "") => `/${locale}${path}`;

async function ready(page: Page) {
    await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
    if (await cookieBanner(page).isVisible()) {
        await acceptCookiesButton(page).click();
        await expect(cookieBanner(page)).toBeHidden();
    }
}

test.describe("Archive badges", () => {
    // "Accept" also grants the comments purpose: never reach Disqus from a spec (comments.spec.ts).
    test.beforeEach(async ({ page }) => {
        await blockDisqus(page);
    });
    test("every migrated article is an archive; the live ones are not, and are new within their window", async ({
        page,
    }) => {
        await page.goto(at("fr", "/articles"));
        await ready(page);
        // The E2E server lists 10 entries per page (tests/e2e/support/pagination.ts): "load more"
        // appends the rest, so every card is on screen (the deployed site shows them all at once).
        await page.getByRole("link", { name: "Charger la suite" }).click();
        const cards = page.locator(".article-feed .article-teaser");
        await expect(cards).toHaveCount(17);
        await expect(page.locator(".article-feed .entry-badge--archive")).toHaveCount(15);
        let newCount = 0;
        for (const article of LIVE_ARTICLES) {
            const live = cards.filter({ hasText: article.title });
            await expect(live).toHaveCount(1);
            await expect(live.locator(".entry-badge--archive")).toHaveCount(0);
            const liveIsNew = isNew(article);
            if (liveIsNew) newCount += 1;
            await expect(live.locator(".entry-badge--new")).toHaveCount(liveIsNew ? 1 : 0);
        }
        // No archive is ever new: the live cards are the only ones that can carry the badge.
        await expect(page.locator(".article-feed .entry-badge--new")).toHaveCount(newCount);
    });

    test("an archived reminder page shows the badge and the notice", async ({ page }) => {
        await page.goto(at("fr", "/pense-betes/installation-de-node-js"));
        await ready(page);
        await expect(page.locator(".article__meta .entry-badge--archive")).toHaveText("Archive");
        await expect(page.locator(".article__archive-notice")).toBeVisible();
    });

    test("the home blocks: latest articles (the live one), reminders titled as archives", async ({ page }) => {
        await page.goto(at("fr"));
        await ready(page);
        await expect(
            page.locator("#latest-articles").getByRole("heading", { level: 2, name: "Derniers articles" }),
        ).toBeVisible();
        await expect(page.locator("#latest-articles .entry-badge--archive")).toHaveCount(0);
        await expect(
            page.locator("#latest-reminders").getByRole("heading", { level: 2, name: "Pense-bêtes (archives)" }),
        ).toBeVisible();
        await expect(page.getByRole("heading", { name: /Articles \(archives\)|Derniers pense-bêtes/ })).toHaveCount(0);
    });
});
