// Page size of every collection listing while the E2E server runs (COLLECTION_PAGE_SIZE, server-only,
// tests only: lib/env-server.ts). ezjsdev ships 16 articles, so 10 entries per page gives a real
// 2-page listing (docs/articles.md → Pagination). playwright.config.ts passes it to the server.
// The deployed site lists everything on one page (constants/site.ts → COLLECTION_DEFAULTS.pageSize).
export const E2E_PAGE_SIZE = 10;
