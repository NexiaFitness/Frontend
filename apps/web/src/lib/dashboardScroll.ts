/**
 * dashboardScroll.ts — Scroll del main del dashboard (#dashboard-main-scroll).
 * Contexto: las vistas no usan window.scrollTo; el overflow vive en el shell.
 * Notas de mantenimiento: AfterPaint devuelve cancelación. Sin ella, timeouts y rAF siguen tras desmontar y en tests tocan document/window ya cerrados.
 * @author Frontend Team
 * @since v6.2.0
 */

import {
    isSessionsCalendarFocus,
    isSessionsCalendarFocusQueryCleanup,
} from "@/utils/clientSessionsUrl";

export const DASHBOARD_MAIN_SCROLL_ID = "dashboard-main-scroll";

/**
 * Padding inferior obligatorio en páginas con `<DashboardFixedFooter />`.
 * Usa la altura medida del footer cuando está montado; fallback 6rem (pb-24).
 * Alias canónico premium: `PLATFORM_PAGE_FOOTER_CLEARANCE` (platformPremiumPresentation.ts).
 * Doc: design/platform/specs-vista/DASHBOARD_CONTENT_SPACING_SPEC.md §11
 */
export const DASHBOARD_FIXED_FOOTER_PADDING_CLASS =
  "pb-[max(6rem,var(--dashboard-fixed-footer-height,6rem))]";

/** Reserva inferior del contenedor scroll al anclar/focalizar elementos. */
export const DASHBOARD_MAIN_SCROLL_PADDING_CLASS =
  "scroll-pb-[max(6rem,var(--dashboard-fixed-footer-height,6rem))]";

export function getDashboardMainScrollElement(): HTMLElement | null {
    return document.getElementById(DASHBOARD_MAIN_SCROLL_ID);
}

function applyDashboardMainScrollToTop(behavior: ScrollBehavior): void {
    const el = getDashboardMainScrollElement();
    if (el) {
        el.scrollTop = 0;
        el.scrollLeft = 0;
        el.scrollTo({ top: 0, left: 0, behavior });
    }
    // Fallback por si alguna vista aún desborda el viewport en window.
    window.scrollTo({ top: 0, left: 0, behavior });
    if (typeof document !== "undefined") {
        if (document.documentElement) {
            document.documentElement.scrollTop = 0;
        }
        if (document.body) {
            document.body.scrollTop = 0;
        }
    }
}

function scheduleDashboardMainToTop(behavior: ScrollBehavior): () => void {
    let cancelled = false;
    const rafIds: number[] = [];

    const apply = () => {
        if (cancelled) return;
        applyDashboardMainScrollToTop(behavior);
    };

    apply();
    rafIds.push(
        requestAnimationFrame(() => {
            apply();
            rafIds.push(requestAnimationFrame(apply));
        }),
    );

    return () => {
        cancelled = true;
        rafIds.forEach((id) => cancelAnimationFrame(id));
    };
}

export function scrollDashboardMainToTop(
    behavior: ScrollBehavior = "auto",
): void {
    scheduleDashboardMainToTop(behavior);
}

/** Reintenta tras lazy/Suspense y cambios de altura del layout (p. ej. editar plan). */
export function scrollDashboardMainToTopAfterPaint(
    behavior: ScrollBehavior = "auto",
): () => void {
    const cancels: Array<() => void> = [scheduleDashboardMainToTop(behavior)];
    const timerIds = [0, 50, 150, 300].map((delayMs) =>
        window.setTimeout(() => {
            cancels.push(scheduleDashboardMainToTop(behavior));
        }, delayMs),
    );

    return () => {
        timerIds.forEach((id) => window.clearTimeout(id));
        cancels.forEach((cancel) => cancel());
    };
}

export interface ScrollDashboardElementOptions {
    behavior?: ScrollBehavior;
    /** Margen respecto al borde superior visible del main (px). */
    offsetTop?: number;
    /** Reserva inferior (footer fijo + bottom nav). */
    offsetBottom?: number;
    /** `start` = anclar arriba (focus en formularios); `contain` = mínimo desplazamiento. */
    align?: "start" | "contain";
}

/** Margen estándar anclas premium (scroll-mt-24 + header main). */
export const DASHBOARD_ANCHOR_OFFSET_TOP = 96;

export const DASHBOARD_ANCHOR_OFFSET_BOTTOM = 160;

export const DASHBOARD_ANCHOR_SCROLL_OPTIONS: ScrollDashboardElementOptions = {
    behavior: "auto",
    align: "start",
    offsetTop: DASHBOARD_ANCHOR_OFFSET_TOP,
    offsetBottom: DASHBOARD_ANCHOR_OFFSET_BOTTOM,
};

function tryScrollElementIntoView(
    target: HTMLElement,
    behavior: ScrollBehavior,
    align: ScrollDashboardElementOptions["align"],
): void {
    if (typeof target.scrollIntoView !== "function") {
        return;
    }
    target.scrollIntoView({
        behavior,
        block: align === "start" ? "start" : "nearest",
    });
}

/** Desplaza el main del dashboard hasta dejar `target` visible. */
export function scrollDashboardMainToElement(
    target: HTMLElement,
    options: ScrollDashboardElementOptions = {},
): void {
    const main = getDashboardMainScrollElement();
    const behavior = options.behavior ?? "auto";
    const offsetTop = options.offsetTop ?? 16;
    const offsetBottom = options.offsetBottom ?? 160;
    const align = options.align ?? "contain";

    if (!main) {
        tryScrollElementIntoView(target, behavior, align);
        if (target instanceof HTMLElement && "focus" in target) {
            target.focus({ preventScroll: true });
        }
        return;
    }

    const mainRect = main.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const visibleTop = mainRect.top + offsetTop;
    const visibleBottom = mainRect.bottom - offsetBottom;

    let scrollDelta = 0;
    if (align === "start") {
        scrollDelta = targetRect.top - visibleTop;
    } else if (targetRect.top < visibleTop) {
        scrollDelta = targetRect.top - visibleTop;
    } else if (targetRect.bottom > visibleBottom) {
        scrollDelta = targetRect.bottom - visibleBottom;
    }

    if (Math.abs(scrollDelta) > 1) {
        main.scrollBy({ top: scrollDelta, behavior });
    }

    if (target instanceof HTMLElement && "focus" in target) {
        target.focus({ preventScroll: true });
    }
}

/** Ancla premium tras paint (planificación, sesiones, acordeones). */
export function scrollDashboardMainToAnchorAfterPaint(
    getTarget: () => HTMLElement | null,
    options?: ScrollDashboardElementOptions,
): () => void {
    return scrollDashboardMainToElementAfterPaint(getTarget, {
        ...DASHBOARD_ANCHOR_SCROLL_OPTIONS,
        ...options,
    });
}

/** Reintenta tras paint/layout (p. ej. datos async o secciones colapsables). */
export function scrollDashboardMainToElementAfterPaint(
    getTarget: () => HTMLElement | null,
    options: ScrollDashboardElementOptions = {},
): () => void {
    const run = () => {
        const el = getTarget();
        if (el) scrollDashboardMainToElement(el, options);
    };

    run();
    requestAnimationFrame(() => {
        run();
        requestAnimationFrame(run);
    });
    const timer = window.setTimeout(run, 0);

    return () => window.clearTimeout(timer);
}

/** Sub-journeys F5/F2 en perfil cliente (?tab=planning) — no son navegación de página. */
export function hasPlanningSubJourneyParams(search: string): boolean {
    const params = new URLSearchParams(search);
    return (
        params.has("planningMode") ||
        params.has("blockAuthor") ||
        params.has("blockWeeks")
    );
}

export function isClientPlanningTabSearch(
    search: string,
    pathname: string,
): boolean {
    return (
        pathname.includes("/dashboard/clients/") &&
        new URLSearchParams(search).get("tab") === "planning"
    );
}

/** Cambio de query dentro del tab Planificación (explore ↔ createWhen ↔ D-PAP). */
export function isClientPlanningIntraTabSearchChange(
    prevSearch: string,
    nextSearch: string,
    pathname: string,
): boolean {
    return (
        isClientPlanningTabSearch(prevSearch, pathname) &&
        isClientPlanningTabSearch(nextSearch, pathname)
    );
}

/** Estadísticas de empresa o de un centro: periodo, filtros y comparación viven en la query. */
export function isOrgStatisticsPath(pathname: string): boolean {
    return /^\/dashboard\/org\/(?:centros\/\d+\/)?estadisticas\/?$/.test(pathname);
}

/** Rutas con ?focus=… delegan el scroll a la vista destino. */
export function dashboardRouteDefersScrollReset(search: string): boolean {
    const params = new URLSearchParams(search);
    if (params.has("focus")) return true;
    if (isSessionsCalendarFocus(params)) return true;
    return hasPlanningSubJourneyParams(search);
}

export interface DashboardNavigationLocation {
    pathname: string;
    search: string;
}

/** Política única: ¿resetear scroll del main tras un cambio de ruta/query? */
export function shouldResetDashboardScrollOnNavigation(
    prev: DashboardNavigationLocation | null,
    next: DashboardNavigationLocation,
): boolean {
    if (prev == null) {
        return true;
    }
    if (
        prev.pathname === next.pathname &&
        prev.search === next.search
    ) {
        return false;
    }
    if (dashboardRouteDefersScrollReset(next.search)) {
        return false;
    }
    if (prev.pathname === next.pathname && isOrgStatisticsPath(next.pathname)) {
        return false;
    }
    if (
        prev.pathname === next.pathname &&
        isSessionsCalendarFocusQueryCleanup(prev.search, next.search)
    ) {
        return false;
    }
    if (
        prev.pathname === next.pathname &&
        isClientPlanningIntraTabSearchChange(
            prev.search,
            next.search,
            next.pathname,
        )
    ) {
        return false;
    }
    return true;
}

/** Selector estable para anclar scroll al abrir/cerrar el picker inline del constructor. */
export function getConstructorRowAnchorSelector(rowId: string): string {
    return `[data-constructor-row-id="${CSS.escape(rowId)}"]`;
}

export function captureConstructorRowViewportTop(rowId: string): number | null {
    const el = document.querySelector(getConstructorRowAnchorSelector(rowId));
    return el ? el.getBoundingClientRect().top : null;
}

/** Compensa el scroll del main cuando un reflow mueve la card del constructor en viewport. */
export function compensateDashboardScrollForRowViewportShift(
    rowId: string,
    viewportTopBefore: number,
): boolean {
    const main = getDashboardMainScrollElement();
    const el = document.querySelector(getConstructorRowAnchorSelector(rowId));
    if (!main || !el) return false;

    const delta = el.getBoundingClientRect().top - viewportTopBefore;
    if (Math.abs(delta) < 1) return false;

    main.scrollTop += delta;
    return true;
}
