import { expect, test } from "@playwright/test";
import { BUILT_WITH_ENABLED } from "../../constants/site";
import { SUPPORTED_LOCALES } from "../../i18n/locales";
import { localized } from "./support/pathnames";

// ezjsdev has its own Projects page: the "Built with" page of Axons is off (constants/built-with.ts,
// docs/architecture.md → Built-with page). Axons' spec of the page itself is replaced by this one.
const ROUTES = SUPPORTED_LOCALES.map((locale) => [locale, localized(locale, "/built-with")] as const);

test.describe("Built-with page, off", () => {
    test("the list of sites is empty", () => expect(BUILT_WITH_ENABLED).toBe(false));

    for (const [locale, url] of ROUTES) {
        test(`${locale}: ${url} is a 404, linked from neither the shell nor the HTML sitemap`, async ({ request }) => {
            expect((await request.get(url)).status()).toBe(404);
            for (const page of ["/", "/sitemap"]) {
                const res = await request.get(localized(locale, page));
                expect(res.status()).toBe(200);
                expect(await res.text()).not.toContain(url.split("/").pop());
            }
            expect((await request.get(`/og/${locale}/built-with.png`)).status()).toBe(404);
        });
    }

    test("sitemap.xml does not list it", async ({ request }) => {
        const xml = await (await request.get("/sitemap.xml")).text();
        expect(xml).toContain("<loc>");
        for (const [, url] of ROUTES) expect(xml).not.toContain(url);
    });
});
