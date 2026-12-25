import { expect, test, type Page } from "@playwright/test";
import { ARTICLES_ENABLED } from "../../constants/site";
import { blockDisqus } from "./support/disqus";
import { acceptCookiesButton, cookieBanner, languageButton, languageOption } from "./support/home";
import { lp, lpRe } from "./support/locale-path";
import { E2E_PAGE_SIZE } from "./support/pagination";

// Articles: listing -> article -> language switch onto the TRANSLATED slug, SEO tags, sitemap and
// the home "latest articles" block. Relies on the EZJSDEV articles (content/articles/, translated in
// every supported locale): qwen-atelier (2026-12-23) and neural-network-js (2026-11-25), the only
// non-archived ones, then the two most recent archives tco-2015-round-3-peg-jump (2015-07-22) and tco-2015-round-2-path-defense
// (2015-07-20); material-design carries the GFM table.

async function ready(page: Page) {
    await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
    // The cookie banner (present when CI enables ads) must not sit over the links we click.
    if (await cookieBanner(page).isVisible()) {
        await acceptCookiesButton(page).click();
        await expect(cookieBanner(page)).toBeHidden();
    }
}

test.describe("Articles", () => {
    // A site that turned the section off (constants/site.ts) has nothing to check here.
    test.skip(!ARTICLES_ENABLED, "articles section disabled (ARTICLES_ENABLED = false)");
    // "Accept" also grants the comments purpose: when comments are on, the entry pages would load
    // Disqus. Never reach it from a spec (tests/e2e/comments.spec.ts covers the comments).
    test.beforeEach(async ({ page }) => {
        await blockDisqus(page);
    });

    test("list -> article -> language switch on the translated slug", async ({ page }) => {
        await page.goto("/fr/articles");
        await ready(page);
        await expect(page.getByRole("heading", { level: 1, name: "Articles" })).toBeVisible();
        // Newest first; the E2E server lists E2E_PAGE_SIZE entries per page (tests/e2e/support/pagination.ts),
        // the older ones are on page 2 (articles-pagination.spec.ts).
        const titles = page.locator(".article-feed .article-teaser__title");
        await expect(titles).toHaveCount(E2E_PAGE_SIZE);
        await expect(titles.nth(0)).toHaveText("Qwen 4 en local : un site dérivé d'Axons, codé sur mon PC de jeu");
        await expect(titles.nth(1)).toHaveText("Un réseau de neurones en JavaScript, pas à pas");
        await expect(titles.nth(2)).toHaveText("TCO 2015 - Round 3 - PegJump");
        await expect(titles.nth(3)).toHaveText("TCO 2015 - Round 2 - PathDefense");

        // PegJump: the most recent article with an image in its body.
        await titles.nth(2).getByRole("link").click();
        await expect(page).toHaveURL(lpRe("fr", "/articles/tco-2015-round-3-peg-jump"));
        await expect(page.getByRole("heading", { level: 1, name: "TCO 2015 - Round 3 - PegJump" })).toBeVisible();
        await expect(page.locator(".article-body img").first()).toHaveAttribute(
            "src",
            "/articles/tco-2015-round-3-peg-jump/pegjump-seed1-init.png",
        );

        await languageButton(page).click();
        await languageOption(page, "Deutsch").click();
        await expect(page).toHaveURL(lpRe("de", "/artikel/tco-2015-runde-3-peg-jump"));
        await expect(page.getByRole("heading", { level: 1, name: "TCO 2015 - Runde 3 - PegJump" })).toBeVisible();
    });

    test("Markdown is rendered as elements: GFM table and fenced code", async ({ page }) => {
        await page.goto("/fr/articles/page-simple-material-design");
        await expect(page.locator(".article-body table")).toBeVisible();
        await expect(page.locator(".article-body table")).toContainText("#3f51b5");
        await expect(page.locator(".article-body pre code").first()).toContainText("material-design.min.css");
    });

    test("canonical, hreflang and JSON-LD of the article page", async ({ page }) => {
        await page.goto("/fr/articles/tco-2015-round-2-path-defense");
        const canonical = page.locator('link[rel="canonical"]');
        await expect(canonical).toHaveAttribute(
            "href",
            new RegExp(`${lp("fr", "/articles/tco-2015-round-2-path-defense")}$`),
        );
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
            "href",
            new RegExp(`${lp("en", "/articles/tco-2015-round-2-path-defense")}$`),
        );
        await expect(page.locator('link[rel="alternate"][hreflang="pt"]')).toHaveAttribute(
            "href",
            new RegExp(`${lp("pt", "/artigos/tco-2015-ronda-2-path-defense")}$`),
        );
        const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
        expect(jsonLd).toMatchObject({ "@type": "BlogPosting", inLanguage: "fr", datePublished: "2015-07-20" });
    });

    test("a slug from another language leads to the 404 page, not indexable", async ({ page }) => {
        // A real 404 + robots noindex: nothing streams before notFound() under [locale].
        const res = await page.goto("/fr/articles/tco-2015-ronda-2-path-defense");
        expect(res?.status()).toBe(404);
        await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
        await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
        await expect(page.getByText("Nous avons fouillé tout le multivers")).toBeVisible();
        await page.getByRole("link", { name: "Retour à l'accueil" }).click();
        await expect(page).toHaveURL(lpRe("fr"));
    });

    test("home shows the most recent non-archived articles with a link to the list", async ({ page }) => {
        await page.goto("/fr");
        await ready(page);
        const block = page.locator("#latest-articles");
        // Every migrated article is an archive (constants/site.ts → COLLECTION_DEFAULTS.archiveBefore), so the
        // block lists only the non-archived ones (lib/articles/status.ts → pickLatest): two so far.
        await expect(block.getByRole("heading", { level: 2, name: "Derniers articles" })).toBeVisible();
        await expect(block.locator(".article-teaser")).toHaveCount(2);
        await expect(block.locator(".article-teaser__title")).toHaveText([
            "Qwen 4 en local : un site dérivé d'Axons, codé sur mon PC de jeu",
            "Un réseau de neurones en JavaScript, pas à pas",
        ]);
        await block.getByRole("link", { name: /Tous les articles/ }).click();
        await expect(page).toHaveURL(lpRe("fr", "/articles"));
    });

    test("the sitemap lists every article translation", async ({ request }) => {
        const xml = await (await request.get("/sitemap.xml")).text();
        expect(xml).toContain(`${lp("fr", "/articles/tco-2015-round-3-peg-jump")}</loc>`);
        expect(xml).toContain(`${lp("en", "/articles/tco-2015-round-3-peg-jump")}</loc>`);
        expect(xml).toContain(`${lp("es", "/articulos/tco-2015-ronda-3-peg-jump")}</loc>`);
        expect(xml).toContain(`${lp("de", "/artikel")}</loc>`);
        expect(xml).toContain(`${lp("fr", "/articles/reseau-de-neurones-en-javascript-pas-a-pas")}</loc>`);
        expect(xml).toContain(`${lp("pt", "/artigos/rede-neural-em-javascript-passo-a-passo")}</loc>`);
        expect(xml).toContain(`${lp("fr", "/articles/qwen-4-en-local-un-site-derive-d-axons")}</loc>`);
        expect(xml).toContain(`${lp("de", "/artikel/qwen-4-lokal-eine-website-auf-basis-von-axons")}</loc>`);
    });
});
