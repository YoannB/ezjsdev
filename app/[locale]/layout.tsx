import { CookieBanner } from "@/components/layout/CookieBanner";
import { GtmScript } from "@/components/layout/GtmScript";
import { SiteShell } from "@/components/site/ide/SiteShell";
import { SplashLoader } from "@/components/ui";
import { CLIENT_MESSAGES } from "@/i18n/client-messages";
import { routing } from "@/i18n/routing";
import { pickMessages, type Messages } from "@/lib/client-messages";
import { AppProviders } from "@/providers/AppProviders";
import { hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

// Target of the skip link: the id of the IDE editor <main> (components/site/ide/IdeShell.tsx).
const MAIN_ID = "main";

// Segment layout: validates the locale, loads messages, sets up the providers and the chrome.
// The page FRAME is ezjsdev's IDE shell (components/site/ide/SiteShell: title bar, explorer, tabs,
// the editor = <main>, preview, terminal, status bar) in place of Header / <main> / Footer.
// <html>/<body> and the inline boot script live in app/layout.tsx (root). No SiteBackground: the
// IDE frame fills the viewport (PAGE_WIDTH "default", SITE_BACKGROUND null).
export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
    children,
    params,
}: {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    // Client Components only get the namespaces they read (i18n/client-messages.ts); Server
    // Components keep the full catalogue through getTranslations.
    const messages = pickMessages((await getMessages({ locale })) as Messages, CLIENT_MESSAGES);
    const t = await getTranslations({ locale, namespace: "common" });

    return (
        <AppProviders locale={locale} messages={messages} initialThemeMode="system" initialConsent={null}>
            {/* Skip link: the FIRST focusable element of every page, visually hidden until focused
          (styles/a11y.css). A plain <a> (no client routing): the browser moves focus to the target,
          the IDE editor <main id="main" tabIndex={-1}> (components/site/ide/IdeShell.tsx). */}
            <a href={`#${MAIN_ID}`} className="skip-link">
                {t("skipToContent")}
            </a>
            <SiteShell locale={locale}>{children}</SiteShell>
            <CookieBanner />
            <GtmScript />
            {/* SplashLoader hides #app-splash (rendered by the root) via .is-leaving: non-destructive
          CSS mutation, never el.remove() (which would corrupt hydration). */}
            <SplashLoader />
        </AppProviders>
    );
}
