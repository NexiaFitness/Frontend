/**
 * clientOverviewPulseSelectors.test.ts — Tests selectores cockpit Resumen (UX-OVERVIEW F0).
 */

import { describe, expect, it } from "vitest";
import {
    buildPlanCompact,
    buildPulseRows,
    buildRecommendationsMode,
    buildStatChips,
    findLastCompletedSession,
    findUpcomingSession,
} from "../clientOverviewPulseSelectors";
import type { BuildOverviewViewModelInput } from "../clientOverviewPulseSelectors";
import type { ActivePlanByClientOut } from "@nexia/shared/types/training";
import { createMockTrainingSession } from "@/test-utils/fixtures/clients";

const baseInput = (overrides: Partial<BuildOverviewViewModelInput> = {}): BuildOverviewViewModelInput => ({
    clientId: 1,
    sessions: [],
    testResults: [],
    progressHistory: [],
    activeInjuries: [],
    loadInsights: null,
    ...overrides,
});

const planStarting = (start_date: string): ActivePlanByClientOut =>
    ({
        id: 7,
        status: "active",
        display_name: "Fuerza base",
        start_date,
        end_date: "2099-12-31",
    }) as ActivePlanByClientOut;

describe("clientOverviewPulseSelectors", () => {
    it("el plan en curso dice «Activo»", () => {
        expect(buildPlanCompact(planStarting("2026-01-01"), []).activePlanStatus?.label).toBe("Activo");
    });

    it("el plan que aún no ha empezado dice cuándo empieza, no «Activo»", () => {
        const status = buildPlanCompact(planStarting("2099-01-05"), []).activePlanStatus;
        expect(status).toEqual({ key: "future", label: "Empieza el 5 ene" });
    });

    it("findUpcomingSession returns nearest future session", () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().slice(0, 10);
        const sessions = [
            createMockTrainingSession({
                session_date: tomorrowStr,
                status: "scheduled",
            }),
        ];
        expect(findUpcomingSession(sessions)?.session_date).toBe(tomorrowStr);
    });

    it("findUpcomingSession skips today's completed session (B-14)", () => {
        const todayStr = new Date().toISOString().slice(0, 10);
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().slice(0, 10);
        const next = findUpcomingSession([
            createMockTrainingSession({
                id: 1,
                session_date: todayStr,
                status: "completed",
            }),
            createMockTrainingSession({
                id: 2,
                session_date: tomorrowStr,
                status: "scheduled",
            }),
        ]);
        expect(next?.id).toBe(2);
        expect(next?.session_date).toBe(tomorrowStr);
    });

    it("buildPulseRows includes empty row when no activity", () => {
        const rows = buildPulseRows(baseInput());
        expect(rows).toHaveLength(1);
        expect(rows[0].kind).toBe("empty");
    });

    it("buildPulseRows orders session before signals", () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const rows = buildPulseRows(
            baseInput({
                sessions: [
                    createMockTrainingSession({
                        id: 10,
                        session_date: yesterday.toISOString().slice(0, 10),
                        status: "completed",
                    }),
                ],
                loadInsights: {
                    client_id: 1,
                    completed_sessions_count: 1,
                    has_sufficient_data: true,
                    signals: [
                        {
                            signal_type: "plateau",
                            exercise_id: 1,
                            exercise_name: "Press banca",
                            severity: "info",
                            message: "Meseta detectada",
                        },
                    ],
                    recent_loads: [],
                },
            }),
        );
        expect(rows[0].kind).toBe("last_session");
        expect(rows[1].kind).toBe("signal");
    });

    it("buildStatChips uses the next appointment when it comes first", () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
        const day = String(tomorrow.getDate()).padStart(2, "0");
        const tomorrowIso = `${tomorrow.getFullYear()}-${month}-${day}`;
        const chips = buildStatChips(
            baseInput({
                scheduledAppointments: [
                    {
                        id: 9,
                        trainer_id: 1,
                        client_id: 1,
                        client_name: "Diana",
                        scheduled_date: tomorrowIso,
                        start_time: "18:00:00",
                        end_time: "19:00:00",
                        duration_minutes: 60,
                        session_type: "training",
                        status: "scheduled",
                        notes: null,
                        location: null,
                        meeting_link: null,
                        reminder_sent: false,
                        created_at: "2026-12-01T00:00:00",
                        updated_at: "2026-12-01T00:00:00",
                        is_active: true,
                    },
                ],
            }),
        );
        const next = chips.find((c) => c.id === "next_session");
        expect(next?.value).toContain("18:00");
        expect(next?.value).not.toBe("No programada");
    });

    it("buildStatChips marks monotony warning above 2.0", () => {
        const chips = buildStatChips(
            baseInput({
                coherence: {
                    adherence_percentage: 90,
                    sessions_completed: 9,
                    sessions_total: 10,
                    average_srpe: 7,
                    monotony: 2.5,
                    strain: 10,
                    prescribed_vs_perceived: [],
                    monotony_by_week: [],
                    strain_by_week: [],
                    summary: "",
                    recommendations: [],
                },
            }),
        );
        const monotony = chips.find((c) => c.id === "monotony");
        expect(monotony?.tone).toBe("warning");
        expect(monotony?.href).toContain("daily-coherence");
    });

    it("buildStatChips shows not enough data when weekly monotony is undefined", () => {
        const chips = buildStatChips(
            baseInput({
                coherence: {
                    adherence_percentage: 100,
                    sessions_completed: 1,
                    sessions_total: 1,
                    average_srpe: 6,
                    monotony: null,
                    strain: null,
                    prescribed_vs_perceived: [],
                    monotony_by_week: [],
                    strain_by_week: [],
                    summary: "",
                    recommendations: [],
                },
            }),
        );
        const monotony = chips.find((c) => c.id === "monotony");
        expect(monotony?.value).toBe("Sin datos suficientes");
        expect(monotony?.tone).toBe("neutral");
    });

    it("buildRecommendationsMode maps incomplete and complete", () => {
        expect(
            buildRecommendationsMode({
                client_id: 1,
                status: "incomplete",
                message: "Falta data",
                missing_fields: ["experiencia"],
                recommendations: null,
                based_on: {
                    experience: null,
                    training_frequency: null,
                    session_duration: null,
                    objective: null,
                },
            }),
        ).toBe("incomplete");
        expect(
            buildRecommendationsMode({
                client_id: 1,
                status: "complete",
                recommendations: {
                    volume: {
                        level: "moderate",
                        level_es: "Moderado",
                        range: "10-15",
                        min_sets: 10,
                        max_sets: 15,
                        weekly_sets_by_level: [2, 3, 5, 6, 8, 9, 11, 12, 14, 15],
                        explanation: "",
                    },
                    intensity: {
                        level: "moderate",
                        level_es: "Moderado",
                        rpe_range: "7-8",
                        percent_1rm_range: "70-80",
                        rir_range: "2-3",
                        explanation: "",
                    },
                    exercise_selection: {
                        categories: [],
                        categories_raw: [],
                        explanation: "",
                    },
                },
                based_on: {
                    experience: "intermediate",
                    training_frequency: 3,
                    session_duration: "medium",
                    objective: "Strength",
                },
                scenario: { key: "default", input_classification: {} },
            }),
        ).toBe("compact_ok");
    });

    it("findLastCompletedSession ignores future sessions", () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
        const day = String(tomorrow.getDate()).padStart(2, "0");
        const tomorrowIso = `${tomorrow.getFullYear()}-${month}-${day}`;
        const session = findLastCompletedSession([
            createMockTrainingSession({
                session_date: tomorrowIso,
                status: "completed",
            }),
        ]);
        expect(session).toBeNull();
    });

    it("findLastCompletedSession includes a session completed today", () => {
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        const todayIso = `${today.getFullYear()}-${month}-${day}`;
        const session = findLastCompletedSession([
            createMockTrainingSession({
                id: 21,
                session_date: todayIso,
                status: "completed",
            }),
            createMockTrainingSession({
                id: 4,
                session_date: "2026-12-04",
                status: "completed",
            }),
        ]);
        expect(session?.id).toBe(21);
        expect(session?.session_date).toBe(todayIso);
    });
});
