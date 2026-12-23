import { expect, test } from "@playwright/test";
import { GITHUB_URL, MODULES, SITE_VERSION_DISPLAY } from "../../constants/site";
import { AXONS_VERSION } from "../../lib/axons";
import { moduleVersions } from "../../lib/update-check";
import pkg from "../../package.json" with { type: "json" };
import { acceptCookiesButton, cookieBanner } from "./support/home";
import { lp } from "./support/locale-path";

// Versions (docs/architecture.md → Versions). NEXT_PUBLIC_SITE_VERSION is inlined in the app only,
// so the expected site version is read from package.json here.

test.describe("Versions", () => {
    test("/version.json describes the deploy and is never cached", async ({ request }) => {
        const res = await request.get("/version.json");
        expect(res.status()).toBe(200);
        expect(res.headers()["content-type"]).toContain("application/json");
        expect(res.headers()["cache-control"]).toContain("no-store");
        const body = await res.json();
        expect(body).toEqual({
            deployId: expect.any(String),
            site: pkg.version,
            axons: AXONS_VERSION,
            modules: moduleVersions(MODULES),
        });
        expect(body.deployId).not.toBe("");
    });

    test("every page names the Axons release in its generator tag", async ({ page }) => {
        for (const path of [lp("en", "/"), lp("fr", "/no-such-page-xyz")]) {
            await page.goto(path);
            await expect(page.locator('meta[name="generator"]')).toHaveAttribute("content", `Axons ${AXONS_VERSION}`);
        }
    });

    test("the footer shows the site version", async ({ page }) => {
        test.skip(!SITE_VERSION_DISPLAY.enabled, "version hidden on this site (SITE_VERSION_DISPLAY)");
        await page.goto(lp("en", "/"));
        const version = page.getByRole("contentinfo").getByText(pkg.version);
        await expect(version).toBeVisible();
        // ezjsdev: a link to the GitHub release of the tag (never followed here), or plain text without href.
        const link = page.getByRole("contentinfo").getByRole("link", { name: `Version ${pkg.version} (new tab)` });
        if (SITE_VERSION_DISPLAY.href === null) return expect(link).toHaveCount(0);
        await expect(link).toHaveAttribute("href", `${GITHUB_URL}/releases/tag/v${pkg.version}`);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        // On a small screen the cookie banner covers the end of the page until the visitor chooses.
        await expect(page.locator("#app-splash")).toHaveClass(/is-leaving/);
        if (await cookieBanner(page).isVisible()) await acceptCookiesButton(page).click();
        await link.hover();
        await expect(link).toHaveCSS("text-decoration-line", "underline");
    });

    // ezjsdev: copyright on the left, links in the middle, version on the right.
    test("status bar order: copyright, links, version", async ({ page }) => {
        test.skip(!SITE_VERSION_DISPLAY.enabled, "version hidden on this site (SITE_VERSION_DISPLAY)");
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.goto(lp("en", "/"));
        const left = async (selector: string) => (await page.locator(selector).boundingBox())!.x;
        const links = (await page.locator(".ide-statusbar__links").boundingBox())!;
        expect(await left(".ide-statusbar__meta")).toBeLessThan(links.x);
        expect(await left(".ide-statusbar__version")).toBeGreaterThan(links.x + links.width);
        const version = (await page.locator(".ide-statusbar__version").boundingBox())!;
        expect(1280 - (version.x + version.width)).toBeLessThan(20);
    });
});
