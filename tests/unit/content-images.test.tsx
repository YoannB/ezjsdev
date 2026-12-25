import { ArticleBody } from "@/components/content/ArticleBody";
import { COLLECTIONS } from "@/constants/site";
import { SUPPORTED_LOCALES } from "@/i18n/locales";
import { parseArticleFile, type Article } from "@/lib/articles/parse";
import messages from "@/messages/fr.json";
import { NextIntlClientProvider } from "next-intl";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// next-intl navigation is not resolvable under Vitest (reached through the components/ui barrel).
vi.mock("@/i18n/routing", () => ({
    Link: ({ children }: { children: ReactNode }) => children,
    usePathname: () => "/",
    useRouter: () => ({ replace: () => undefined }),
    getPathname: () => "/",
    routing: { locales: ["fr"], defaultLocale: "fr" },
}));

// ezjsdev: opening an image never leaves the page (docs/articles.md, Images in the body). Checked on
// the rendered body of EVERY entry, in every language: a new article is covered without any change here.
const IMAGE_FILE = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

/** GitHub's `/blob/` address of a file is a page about it (source, history), not the image. */
function isImageFile(href: string): boolean {
    const { hostname, pathname } = new URL(href, "https://this-site.example");
    return IMAGE_FILE.test(pathname) && !(hostname === "github.com" && pathname.includes("/blob/"));
}
const inPublic = (href: string) => existsSync(path.join(process.cwd(), "public", decodeURI(href)));

/** What would leave the page, or not open, in a rendered body. */
function problems(markdown: string): string[] {
    const body = document.createElement("div");
    body.innerHTML = renderToStaticMarkup(
        <NextIntlClientProvider locale="fr" messages={messages}>
            <ArticleBody markdown={markdown} imageLabels={messages.entryCover} />
        </NextIntlClientProvider>,
    );
    const found: string[] = [];
    for (const img of body.querySelectorAll("img")) {
        const src = img.getAttribute("src") ?? "";
        if (!img.closest("a.article-body__zoom")) found.push(`image that does not open in the modal: ${src}`);
        if (!img.alt.trim()) found.push(`image without an alt text: ${src}`);
        if (src.startsWith("/") && !inPublic(src)) found.push(`missing file: ${src}`);
    }
    for (const link of body.querySelectorAll("a")) {
        const href = link.getAttribute("href") ?? "";
        const zoom = link.classList.contains("article-body__zoom");
        if (!zoom && isImageFile(href)) found.push(`link that leaves the page for an image: ${href}`);
        if (zoom && href.startsWith("/") && !inPublic(href)) found.push(`missing file: ${href}`);
    }
    return found;
}

function entries(collection: string, locale: string): Article[] {
    const root = path.join(process.cwd(), "content", collection);
    return readdirSync(root).flatMap((id) => {
        const file = path.join(root, id, `${locale}.md`);
        if (!existsSync(file)) return [];
        return [parseArticleFile({ id, locale, raw: readFileSync(file, "utf8"), collection })];
    });
}

describe("images of the Markdown entries", () => {
    const cases = COLLECTIONS.flatMap(({ id }) => SUPPORTED_LOCALES.map((locale) => [id, locale] as const));

    it.each(cases)("%s, %s: every image opens in the modal, no link leaves the page for an image", (id, locale) => {
        const list = entries(id, locale);
        expect(list.length).toBeGreaterThan(0);
        const found = list.flatMap((entry) => problems(entry.body).map((problem) => `${entry.id}: ${problem}`));
        expect(found).toEqual([]);
    });

    it.each(cases)("%s, %s: the cover, its full image and its card image are files of this site", (id, locale) => {
        const covers = entries(id, locale).flatMap(({ image, imageFull, imageCard }) =>
            [image, imageFull, imageCard].filter((f) => !!f),
        );
        expect(covers.filter((file) => !file!.startsWith("/") || !inPublic(file!))).toEqual([]);
    });

    // The check itself: each case of the table in docs/articles.md is caught.
    const IMAGE = "/articles/material-design/material-design.css.png";
    it.each([
        ["a text link to an image", `[see](${IMAGE})`],
        ["a text link to an image of another host", "[see](https://example.com/a.png?raw=1)"],
        ["an image linked to an image of another host", `[![alt](${IMAGE})](https://example.com/a.webp)`],
        ["an image linked to a page", `[![alt](${IMAGE})](/a-page)`],
        ["an image without an alt text", `![](${IMAGE})`],
        ["a missing file", "![alt](/articles/nothing.png)"],
    ])("reports %s", (_, markdown) => expect(problems(markdown)).not.toEqual([]));

    it.each([
        ["an image", `![alt](${IMAGE})`],
        ["an image linked to its larger file", `[![alt](${IMAGE})](${IMAGE})`],
        ["the page of a file on GitHub", "[home.png](https://github.com/a/b/blob/main/home.png)"],
        ["an image in a code block", '```html\n<img src="a.png">\n```'],
    ])("accepts %s", (_, markdown) => expect(problems(markdown)).toEqual([]));
});
