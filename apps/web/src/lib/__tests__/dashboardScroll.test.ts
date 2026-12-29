import { afterEach, describe, expect, it, vi } from "vitest";

import {
    dashboardRouteDefersScrollReset,
    hasPlanningSubJourneyParams,
    isClientPlanningIntraTabSearchChange,
    scrollDashboardMainToElement,
    scrollDashboardMainToTopAfterPaint,
    shouldResetDashboardScrollOnNavigation,
} from "../dashboardScroll";

const CLIENT_PLANNING = "/dashboard/clients/345";

describe("dashboardScroll — planificación intra-tab", () => {
    it("hasPlanningSubJourneyParams detecta modos F5/F2", () => {
        expect(
            hasPlanningSubJourneyParams("tab=planning&planningMode=createBlock"),
        ).toBe(true);
        expect(
            hasPlanningSubJourneyParams("tab=planning&blockAuthor=create"),
        ).toBe(true);
        expect(hasPlanningSubJourneyParams("tab=planning")).toBe(false);
    });

    it("dashboardRouteDefersScrollReset incluye sub-journeys de planificación", () => {
        expect(
            dashboardRouteDefersScrollReset("tab=planning&planningMode=createBlock"),
        ).toBe(true);
        expect(dashboardRouteDefersScrollReset("tab=planning&focus=alerts")).toBe(
            true,
        );
        expect(dashboardRouteDefersScrollReset("tab=planning")).toBe(false);
    });

    it("isClientPlanningIntraTabSearchChange solo en tab=planning del cliente", () => {
        expect(
            isClientPlanningIntraTabSearchChange(
                "tab=overview",
                "tab=planning",
                CLIENT_PLANNING,
            ),
        ).toBe(false);
        expect(
            isClientPlanningIntraTabSearchChange(
                "tab=planning",
                "tab=planning&planningMode=createBlock",
                CLIENT_PLANNING,
            ),
        ).toBe(true);
    });

    it("shouldResetDashboardScrollOnNavigation — no reset al añadir fase", () => {
        const prev = {
            pathname: CLIENT_PLANNING,
            search: "tab=planning",
        };
        const next = {
            pathname: CLIENT_PLANNING,
            search: "tab=planning&planningMode=createBlock",
        };
        expect(shouldResetDashboardScrollOnNavigation(prev, next)).toBe(false);
    });

    it("shouldResetDashboardScrollOnNavigation — no reset al cancelar createWhen", () => {
        const prev = {
            pathname: CLIENT_PLANNING,
            search: "tab=planning&planningMode=createBlock",
        };
        const next = {
            pathname: CLIENT_PLANNING,
            search: "tab=planning",
        };
        expect(shouldResetDashboardScrollOnNavigation(prev, next)).toBe(false);
    });

    it("shouldResetDashboardScrollOnNavigation — sí reset al cambiar de tab", () => {
        const prev = {
            pathname: CLIENT_PLANNING,
            search: "tab=planning",
        };
        const next = {
            pathname: CLIENT_PLANNING,
            search: "tab=sessions",
        };
        expect(shouldResetDashboardScrollOnNavigation(prev, next)).toBe(true);
    });

    it("Estadísticas de empresa: comparar, filtrar o cambiar de periodo no sube la página", () => {
        const company = "/dashboard/org/estadisticas";
        const center = "/dashboard/org/centros/7/estadisticas";
        expect(
            shouldResetDashboardScrollOnNavigation(
                { pathname: company, search: "" },
                { pathname: company, search: "?centros=1-2" },
            ),
        ).toBe(false);
        expect(
            shouldResetDashboardScrollOnNavigation(
                { pathname: center, search: "?entrenadores=1-2" },
                { pathname: center, search: "?rango=3m" },
            ),
        ).toBe(false);
        expect(
            shouldResetDashboardScrollOnNavigation(
                { pathname: company, search: "" },
                { pathname: center, search: "" },
            ),
        ).toBe(true);
    });
});

describe("scrollDashboardMainToElement — entornos sin scrollIntoView (jsdom)", () => {
    it("no lanza si el target no implementa scrollIntoView", () => {
        const target = document.createElement("div");
        expect(() =>
            scrollDashboardMainToElement(target, { align: "start" }),
        ).not.toThrow();
    });
});

describe("scrollDashboardMainToTopAfterPaint — cancelación", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("sin cancelar, los reintentos vuelven a llamar a scrollTo", () => {
        vi.useFakeTimers();
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

        scrollDashboardMainToTopAfterPaint();
        const afterImmediate = scrollTo.mock.calls.length;
        vi.runAllTimers();

        expect(scrollTo.mock.calls.length).toBeGreaterThan(afterImmediate);
    });

    it("cancelar impide los reintentos posteriores al desmontar", () => {
        vi.useFakeTimers();
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

        const cancel = scrollDashboardMainToTopAfterPaint();
        const afterImmediate = scrollTo.mock.calls.length;
        cancel();
        vi.runAllTimers();

        expect(scrollTo.mock.calls.length).toBe(afterImmediate);
    });
});
