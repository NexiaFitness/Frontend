/**
 * sessionDayContextPresentation.test.ts — resolveSessionDayPhaseContext (G22).
 */

import { describe, expect, it } from "vitest";
import type { SessionRecommendationsResponse } from "@nexia/shared/types/sessionRecommendations";
import {
    buildStructureGapViewModel,
    resolveDayPlanPrimaryLabel,
    resolveQualityLabel,
    resolveSessionDayPhaseContext,
    SESSION_DAY_CONTEXT_COPY,
} from "../sessionDayContextPresentation";

describe("resolveSessionDayPhaseContext", () => {
    it("returns null when response is undefined", () => {
        expect(
            resolveSessionDayPhaseContext({
                response: undefined,
                sessionDate: "2026-10-02",
            }),
        ).toBeNull();
    });

    it("returns no_active_plan when plan inactive", () => {
        const response: SessionRecommendationsResponse = {
            client_id: 1,
            session_date: "2026-10-02",
            has_active_plan: false,
            recommendations: null,
            coherence_warnings: [],
        };
        const ctx = resolveSessionDayPhaseContext({
            response,
            sessionDate: "2026-10-02",
        });
        expect(ctx?.kind).toBe("no_active_plan");
        expect(ctx && "title" in ctx && ctx.title).toBe(
            SESSION_DAY_CONTEXT_COPY.noPlanTitle,
        );
    });

    it("returns outside_phase once when plan has phases but no planned values", () => {
        const response: SessionRecommendationsResponse = {
            client_id: 1,
            session_date: "2026-10-02",
            has_active_plan: true,
            has_planned_values: false,
            has_planned_day: false,
            recommendations: null,
            coherence_warnings: [],
        };
        const ctx = resolveSessionDayPhaseContext({
            response,
            sessionDate: "2026-10-02",
            periodBlocks: [
                {
                    id: 1,
                    start_date: "2026-09-01",
                    end_date: "2026-12-31",
                } as never,
            ],
        });
        expect(ctx?.kind).toBe("outside_phase");
        expect(ctx && "body" in ctx && ctx.body).toBe(
            SESSION_DAY_CONTEXT_COPY.outsidePhaseBody,
        );
    });
});

describe("buildStructureGapViewModel", () => {
    // Bloque del 21 al 31 dic con entreno martes, jueves y sábado; el domingo 27 es de la semana 1.
    const day = (patch: object = {}) =>
        ({
            training_plan_id: 7,
            period_block_id: 9,
            block_week_ordinal: 1,
            movement_patterns: [],
            current_week_has_structure: true,
            current_day_has_patterns: false,
            structure_coverage: { complete: true, missing_week_ordinals: [], days_without_patterns: [] },
            ...patch,
        }) as never;
    const gaps = (days_without_patterns: { week: number; dow: number }[]) => ({
        structure_coverage: { complete: false, missing_week_ordinals: [], days_without_patterns },
    });

    it("día libre en una semana configurada: informa, no avisa", () => {
        const gap = buildStructureGapViewModel(day(), "2026-12-27");
        expect(gap).toMatchObject({ show: true, tone: "info", message: SESSION_DAY_CONTEXT_COPY.restDayTitle });
        expect(gap.configurePath).toContain("?week=1");
    });

    it("día de entreno sin patrones: avisa de que faltan", () => {
        const gap = buildStructureGapViewModel(day(gaps([{ week: 1, dow: 7 }])), "2026-12-27");
        expect(gap).toMatchObject({
            show: true,
            tone: "warning",
            message: SESSION_DAY_CONTEXT_COPY.dayWithoutPatternsHint,
        });
    });

    it("el mismo día sin patrones en otra semana no cuenta para esta", () => {
        const gap = buildStructureGapViewModel(day(gaps([{ week: 2, dow: 7 }])), "2026-12-27");
        expect(gap.tone).toBe("info");
    });

    it("semana sin configurar: avisa; con patrones no dice nada", () => {
        const empty = buildStructureGapViewModel(day({ current_week_has_structure: false }), "2026-12-27");
        expect(empty).toMatchObject({ tone: "warning", message: SESSION_DAY_CONTEXT_COPY.configureWeekHint });
        const full = buildStructureGapViewModel(day({ movement_patterns: [{ id: 1 }] }), "2026-12-29");
        expect(full.show).toBe(false);
    });
});

describe("resolveQualityLabel", () => {
    it("usa el nombre del catálogo si existe", () => {
        expect(
            resolveQualityLabel("hypertrophy", [
                { slug: "hypertrophy", name: "Hipertrofia" },
            ]),
        ).toBe("Hipertrofia");
    });

    it("no hace Title Case de primary ni hypertrophy", () => {
        expect(resolveQualityLabel("primary", [])).toBe("Primario");
        expect(resolveQualityLabel("hypertrophy", [])).toBe("Hipertrofia");
    });
});

describe("resolveDayPlanPrimaryLabel", () => {
    it("pinta Fuerza máxima, no el slug", () => {
        expect(
            resolveDayPlanPrimaryLabel(
                { physical_quality: "fuerza_maxima" } as never,
                [{ slug: "fuerza_maxima", name: "Fuerza máxima" }],
            ),
        ).toBe("Fuerza máxima");
    });

    it("si la sesión pertenece a un plan, no dice Sin plan activo", () => {
        expect(resolveDayPlanPrimaryLabel(null, [], false, true)).toBe(
            "Plan no vigente en esta fecha",
        );
    });

    it("sin plan en la sesión ni plan operativo, dice Sin plan activo", () => {
        expect(resolveDayPlanPrimaryLabel(null, [], false, false)).toBe("Sin plan activo");
    });
});

describe("resolveSessionDayPhaseContext", () => {
    it("sesión ligada a un plan cumplido no usa el aviso de sin plan activo", () => {
        const response: SessionRecommendationsResponse = {
            client_id: 1,
            session_date: "2026-11-16",
            has_active_plan: false,
            recommendations: null,
            coherence_warnings: [],
        };
        const ctx = resolveSessionDayPhaseContext({
            response,
            sessionDate: "2026-11-16",
            sessionLinkedToPlan: true,
        });
        expect(ctx?.kind).toBe("plan_not_current");
        expect(ctx && "title" in ctx && ctx.title).toBe("Plan no vigente en esta fecha");
    });
});
