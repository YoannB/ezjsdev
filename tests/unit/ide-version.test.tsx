import type { SiteVersionDisplay } from "@/constants/site";
import messages from "@/messages/en.json";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

// ezjsdev: the site version of the status bar (components/site/ide/IdeShell.tsx). Only the site settings
// vary; the navigation (not loadable under Vitest) and the parts of the shell around it are stubbed.
vi.mock("@/i18n/routing", () => ({
    Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
    usePathname: () => "/",
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), useParams: () => ({}) }));
vi.mock("@/components/ui", () => ({
    LanguageSwitcher: () => null,
    Logo: () => null,
    Tabs: () => null,
    ThemeToggle: () => null,
}));
vi.mock("@/components/layout/UpdateBanner", () => ({ UpdateBanner: () => null }));
vi.mock("@/components/site/demo/DemoTrigger", async () => ({
    DemoContext: (await import("react")).createContext(null),
    DemoButton: () => null,
}));
vi.mock("@/components/site/demo/DemoTerminal", () => ({ DemoTerminal: () => null }));
vi.mock("@/hooks/use-consent", () => ({ useCookieConsent: () => ({ reopen: () => {} }) }));
vi.mock("@/hooks/use-update-check", () => ({ useUpdateHold: () => {} }));

async function version(display: SiteVersionDisplay) {
    vi.resetModules();
    vi.doMock("@/constants/site", async (original) => ({
        ...(await original<typeof import("@/constants/site")>()),
        SITE_VERSION: "1.2.3",
        SITE_VERSION_DISPLAY: display,
    }));
    const { IdeShell } = await import("@/components/site/ide/IdeShell");
    const root = document.createElement("div");
    root.innerHTML = renderToStaticMarkup(
        <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
            <IdeShell tree={[]} siteUrl="https://example.com">
                page
            </IdeShell>
        </NextIntlClientProvider>,
    );
    return root.querySelector(".ide-statusbar__version");
}

afterEach(() => {
    vi.doUnmock("@/constants/site");
});

it("links the version in a new tab when href is set", async () => {
    const link = await version({ enabled: true, href: "https://example.com/notes" });
    expect(link?.tagName).toBe("A");
    expect(link?.textContent).toBe("Version 1.2.3 (new tab)");
    expect(link?.getAttribute("href")).toBe("https://example.com/notes");
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
});
it("is plain text without href, and absent when disabled", async () => {
    const text = await version({ enabled: true, href: null });
    expect(text?.tagName).toBe("SPAN");
    expect(text?.textContent).toBe("Version 1.2.3");
    expect(await version({ enabled: false, href: null })).toBeNull();
});
