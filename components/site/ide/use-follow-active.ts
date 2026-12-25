"use client";
import { useEffect, type RefObject } from "react";
import { followScroll, type OutlineItem } from "./preview-model";

// Keeps the outline's active entry in view inside the preview panel. Only the PANEL's body is
// scrolled (a computed scrollTop, never scrollIntoView, which may also move the editor, the shell
// or the document); below 64rem the body is not a scroller and nothing moves. It acts when the
// section being read changes, and when a folded panel is unfolded, so a visitor who scrolls the
// outline by themself is left alone. The keyboard focus never moves.
// An Effect: it only synchronizes the DOM's scroll position, no React state.
export function useFollowActive(ref: RefObject<HTMLElement | null>, items: readonly OutlineItem[], active: number) {
    useEffect(() => {
        const nav = ref.current;
        const panel = nav?.closest<HTMLElement>(".ide-panel__body");
        if (!nav || !panel) return;

        const follow = (smooth: boolean) => {
            if (!panel.clientHeight || !/(auto|scroll)/.test(getComputedStyle(panel).overflowY)) return;
            const links = nav.querySelectorAll<HTMLElement>(".ide-outline__link");
            const origin = panel.getBoundingClientRect().top + panel.clientTop - panel.scrollTop;
            const span = (index: number) => {
                const { top, bottom } = links[index].getBoundingClientRect();
                return { top: top - origin, bottom: bottom - origin };
            };
            // First section, or above it: back to the very top, title of the outline included.
            const index = Math.max(0, active);
            const top = followScroll(panel.scrollTop, panel.clientHeight, span(index), {
                top: index > 0 ? span(index - 1).top : 0,
                bottom: index < links.length - 1 ? span(index + 1).bottom : panel.scrollHeight,
            });
            // Called even when nothing has to move: it stops a smooth scroll still running towards
            // the previous section.
            const animate = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            panel.scrollTo({ top, behavior: animate ? "smooth" : "instant" });
        };

        follow(true);
        let shown = panel.clientHeight > 0;
        const sizes = new ResizeObserver(() => {
            const visible = panel.clientHeight > 0;
            if (visible && !shown) follow(false);
            shown = visible;
        });
        sizes.observe(panel);
        return () => sizes.disconnect();
    }, [ref, items, active]);
}
