/**
 * useAthleteRunLoggerDraft.spec.ts — Restore del borrador sin que la hidratación lo borre.
 *
 * Contexto: al entrar a /run la clave de paso llega después del primer render.
 * Si persistimos entonces, un logger vacío borra lo escrito y apaga «Sin guardar todavía».
 * Notas: IndexedDB se sustituye; el hook real decide cuándo leer y cuándo guardar.
 *
 * @author Frontend Team
 * @since v14.0.21
 */

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AthleteLoggerDraft } from "@nexia/shared/offline/athleteSessionTypes";
import {
    clearReduxMocks,
    setAuthenticatedUser,
} from "@/test-utils/mocks/reactReduxMocks";
import {
    useAthleteRunLoggerDraft,
    type UseAthleteRunLoggerDraftOptions,
} from "./useAthleteRunLoggerDraft";

const db = vi.hoisted(() => ({
    drafts: new Map<string, AthleteLoggerDraft>(),
    getDelayMs: 0,
}));

vi.mock("@nexia/shared/offline/athleteSessionDb", () => ({
    getAthleteLoggerDraft: async (
        userId: number,
        sessionId: number,
        stepKey: string
    ) => {
        if (db.getDelayMs > 0) {
            await new Promise((resolve) => {
                setTimeout(resolve, db.getDelayMs);
            });
        }
        return db.drafts.get(`${userId}:${sessionId}:${stepKey}`) ?? null;
    },
    saveAthleteLoggerDraft: async (draft: AthleteLoggerDraft) => {
        db.drafts.set(draft.id, draft);
        return true;
    },
    removeAthleteLoggerDraft: async (
        userId: number,
        sessionId: number,
        stepKey: string
    ) => {
        db.drafts.delete(`${userId}:${sessionId}:${stepKey}`);
        return true;
    },
}));

const athleteUser = {
    id: 31,
    email: "atleta@example.com",
    nombre: "Diana",
    apellidos: "Demo",
    role: "athlete" as const,
    is_active: true,
    is_verified: true,
    created_at: "2026-01-01T00:00:00Z",
};

function baseOptions(
    overrides: Partial<UseAthleteRunLoggerDraftOptions> = {}
): UseAthleteRunLoggerDraftOptions {
    return {
        sessionId: 8895,
        stepKey: null,
        isTimedBlock: false,
        isCurrentStepSaved: false,
        restPhase: "doing",
        weight: null,
        reps: 0,
        rpe: null,
        slotLogs: {},
        roundRpe: null,
        amrapRounds: 0,
        amrapPartialReps: {},
        emomAsPlanned: null,
        emomAthleteNote: "",
        forTimeTotalSeconds: 0,
        noteSlotIds: [4012],
        getDraftForSlot: () => "",
        setWeight: vi.fn(),
        setReps: vi.fn(),
        setRpe: vi.fn(),
        updateSlotLog: vi.fn(),
        setRoundRpe: vi.fn(),
        setAmrapRounds: vi.fn(),
        updateAmrapPartialReps: vi.fn(),
        convertAmrapPartialToFullRound: vi.fn(),
        setEmomAsPlanned: vi.fn(),
        setEmomAthleteNote: vi.fn(),
        onForTimeTotalSecondsChange: vi.fn(),
        setDraftForSlot: vi.fn(),
        ...overrides,
    };
}

describe("useAthleteRunLoggerDraft", () => {
    beforeEach(() => {
        db.drafts.clear();
        db.getDelayMs = 0;
        clearReduxMocks();
        setAuthenticatedUser(athleteUser);
        db.drafts.set("31:8895:step-1", {
            id: "31:8895:step-1",
            userId: 31,
            sessionId: 8895,
            stepKey: "step-1",
            updatedAt: 1,
            loggingRest: true,
            single: { weight: 27, reps: 11 },
            notes: { "4012": "QA single nota 375" },
        });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("al llegar la clave de paso, hidratar reps no borra el borrador ni el aviso", async () => {
        db.getDelayMs = 40;
        const setWeight = vi.fn();
        const setReps = vi.fn();
        const setDraftForSlot = vi.fn();
        const { result, rerender } = renderHook(
            (options: UseAthleteRunLoggerDraftOptions) =>
                useAthleteRunLoggerDraft(options),
            {
                initialProps: baseOptions({ setWeight, setReps, setDraftForSlot }),
            }
        );

        expect(result.current.unsavedVisible).toBe(false);

        rerender(
            baseOptions({
                stepKey: "step-1",
                reps: 10,
                restPhase: "doing",
                setWeight,
                setReps,
                setDraftForSlot,
            })
        );

        await waitFor(() => {
            expect(result.current.unsavedVisible).toBe(true);
        });
        expect(setWeight).toHaveBeenCalledWith(27);
        expect(setReps).toHaveBeenCalledWith(11);
        expect(setDraftForSlot).toHaveBeenCalledWith(4012, "QA single nota 375");

        rerender(
            baseOptions({
                stepKey: "step-1",
                weight: 27,
                reps: 11,
                restPhase: "logging_rest",
                setWeight,
                setReps,
                setDraftForSlot,
            })
        );

        await waitFor(() => {
            expect(db.drafts.get("31:8895:step-1")?.single).toEqual({
                weight: 27,
                reps: 11,
            });
        });
        expect(result.current.unsavedVisible).toBe(true);
    });

    it("sin borrador no muestra el aviso y deja persistir después", async () => {
        db.drafts.clear();
        const { result, rerender } = renderHook(
            (options: UseAthleteRunLoggerDraftOptions) =>
                useAthleteRunLoggerDraft(options),
            { initialProps: baseOptions() }
        );

        rerender(baseOptions({ stepKey: "step-1", reps: 10 }));

        await waitFor(() => {
            expect(result.current.unsavedVisible).toBe(false);
        });

        act(() => {
            result.current.setWeight(18);
            result.current.setReps(8);
        });
        rerender(
            baseOptions({
                stepKey: "step-1",
                weight: 18,
                reps: 8,
                restPhase: "logging_rest",
            })
        );

        await waitFor(() => {
            expect(db.drafts.get("31:8895:step-1")?.single).toEqual({
                weight: 18,
                reps: 8,
            });
        });
        expect(result.current.unsavedVisible).toBe(false);
    });

    it("al avanzar de paso borra el borrador del paso ya guardado", async () => {
        const { rerender } = renderHook(
            (options: UseAthleteRunLoggerDraftOptions) =>
                useAthleteRunLoggerDraft(options),
            {
                initialProps: baseOptions({
                    stepKey: "step-1",
                    weight: 27,
                    reps: 11,
                    restPhase: "logging_rest",
                }),
            }
        );

        await waitFor(() => {
            expect(db.drafts.has("31:8895:step-1")).toBe(true);
        });

        rerender(
            baseOptions({
                stepKey: "step-2",
                isCurrentStepSaved: false,
            })
        );

        await waitFor(() => {
            expect(db.drafts.has("31:8895:step-1")).toBe(false);
        });
    });
});
