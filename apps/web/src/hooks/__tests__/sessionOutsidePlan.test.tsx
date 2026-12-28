/**
 * sessionOutsidePlan.test.tsx — Una sesión fuera del plan no pide nada del plan al servidor.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useWeeklyClientVolumePanel } from "@nexia/shared/hooks/sessionProgramming/useWeeklyClientVolumePanel";
import { useSessionVolumeIntensityPrefill } from "@nexia/shared/hooks/sessionProgramming/useSessionVolumeIntensityPrefill";

const { validateDraft, sessionRec, planRec } = vi.hoisted(() => ({
    validateDraft: vi.fn(),
    sessionRec: vi.fn(),
    planRec: vi.fn(),
}));

vi.mock("@nexia/shared/api/sessionLoadApi", () => ({
    useValidateSessionLoadDraftMutation: () => [validateDraft, { isLoading: false }],
}));
vi.mock("@nexia/shared/api/clientsApi", () => ({
    useGetWeeklySessionLoadByMuscleQuery: () => ({ data: undefined }),
}));
vi.mock("@nexia/shared/api/trainingSessionsApi", () => ({ useGetSessionRecommendationsQuery: sessionRec }));
vi.mock("@nexia/shared/api/trainingPlansApi", () => ({ useGetTrainingPlanRecommendationsQuery: planRec }));

const VOLUME_PARAMS = {
    clientId: 7,
    sessionDateYmd: "2026-12-28",
    plannedVolume1to10: 6,
    intent: "create_session" as const,
};

describe("sesión fuera del plan", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        validateDraft.mockReturnValue({
            unwrap: () => Promise.resolve({ rows: [], missing_day_patterns: [], weekly_target: 0 }),
        });
        sessionRec.mockReturnValue({
            currentData: {
                has_planned_values: true,
                recommendations: { planned_volume_scale: 9, planned_intensity_scale: 8 },
            },
            isLoading: false,
            isFetching: false,
        });
        planRec.mockReturnValue({
            currentData: {
                status: "complete",
                recommendations: { volume: { level: "medium" }, intensity: { level: "low" } },
            },
            isLoading: false,
            isFetching: false,
        });
    });

    it("el borrador viaja sin fecha ni nivel, y no queda objetivo semanal", async () => {
        const { result } = renderHook(() =>
            useWeeklyClientVolumePanel({ ...VOLUME_PARAMS, followsPlan: false }),
        );
        await waitFor(() => expect(validateDraft).toHaveBeenCalled());
        expect(validateDraft.mock.calls[0][0]).toMatchObject({ session_date: null, volume_level: null });
        expect(result.current.weeklyTarget).toBeNull();
    });

    it("dentro del plan sí manda fecha y nivel", async () => {
        renderHook(() => useWeeklyClientVolumePanel(VOLUME_PARAMS));
        await waitFor(() => expect(validateDraft).toHaveBeenCalled());
        expect(validateDraft.mock.calls[0][0]).toMatchObject({
            session_date: "2026-12-28",
            volume_level: 6,
        });
    });

    it("mientras la sesión guardada carga, no calcula con el borrador vacío", async () => {
        const { result, rerender } = renderHook(
            ({ pending }: { pending: boolean }) =>
                useWeeklyClientVolumePanel({
                    ...VOLUME_PARAMS,
                    intent: "edit_session",
                    draftPending: pending,
                    draftExercises: pending
                        ? []
                        : [{ exercise_id: 1, planned_sets: 3, block_type_id: 1 }],
                }),
            { initialProps: { pending: true } },
        );
        expect(validateDraft).not.toHaveBeenCalled();
        expect(result.current.isLoading).toBe(true);
        rerender({ pending: false });
        await waitFor(() => expect(validateDraft).toHaveBeenCalled());
        expect(validateDraft.mock.calls.every((call) => call[0].draft_exercises.length > 0)).toBe(true);
        expect(validateDraft.mock.calls.at(-1)?.[0].draft_exercises).toEqual([
            { exercise_id: 1, planned_sets: 3, block_type_id: 1 },
        ]);
    });

    it("mientras no se conoce el volumen, no pide el cálculo", async () => {
        const { result, rerender } = renderHook(
            ({ pending }: { pending: boolean }) =>
                useWeeklyClientVolumePanel({ ...VOLUME_PARAMS, volumePending: pending }),
            { initialProps: { pending: true } },
        );
        expect(validateDraft).not.toHaveBeenCalled();
        expect(result.current.isLoading).toBe(true);
        rerender({ pending: false });
        await waitFor(() => expect(validateDraft).toHaveBeenCalledTimes(1));
        expect(validateDraft.mock.calls[0][0]).toMatchObject({ volume_level: 6 });
    });

    it("sin nivel propio no inventa uno: el servidor usa el del bloque", async () => {
        renderHook(() => useWeeklyClientVolumePanel({ ...VOLUME_PARAMS, plannedVolume1to10: null }));
        await waitFor(() => expect(validateDraft).toHaveBeenCalled());
        expect(validateDraft.mock.calls[0][0]).toMatchObject({
            session_date: "2026-12-28",
            volume_level: null,
        });
    });

    it("la carga sale del perfil, no del bloque", () => {
        const params = { clientId: 7, sessionDate: "2026-12-28", trainerId: 1 };
        const inPlan = renderHook(() => useSessionVolumeIntensityPrefill(params));
        expect(inPlan.result.current).toMatchObject({ source: "block", volume: 9, intensity: 8 });

        const outside = renderHook(() =>
            useSessionVolumeIntensityPrefill({ ...params, followsPlan: false }),
        );
        expect(outside.result.current).toMatchObject({ source: "profile", volume: 6, intensity: 3 });
    });

    it("dentro del plan, sin entrenador todavía, no da por buena la carga", () => {
        const waiting = renderHook(() =>
            useSessionVolumeIntensityPrefill({
                clientId: 7,
                sessionDate: "2026-12-28",
                trainerId: 0,
            }),
        );
        expect(waiting.result.current.isLoading).toBe(true);
    });
});
