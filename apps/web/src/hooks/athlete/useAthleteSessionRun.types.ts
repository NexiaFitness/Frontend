/**
 * useAthleteSessionRun.types.ts — Contratos de opciones y celebración PR del run guiado.
 * Contexto: extraídos de useAthleteSessionRun para que el hook no crezca (agent.md §7.1 / §18).
 * Notas de mantenimiento: el hook reexporta estos tipos; useAthleteEmomRunPhase puede seguir importando SaveContext del hook.
 * @author Frontend Team
 * @since v8.5.0
 */

import type { AthleteRunStep } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";

export interface AthletePrCelebration {
    exerciseName: string;
    weight: number;
    previousMaxWeight: number | null;
}

export interface AthleteSessionRunSaveContext {
    isGroupRound: boolean;
    isTimedBlock?: boolean;
    groupKind?: AthleteRunStep["groupKind"];
}

export interface UseAthleteSessionRunOptions {
    sessionId: number;
    onSetSaved?: (result: "synced" | "queued" | "offline", context: AthleteSessionRunSaveContext) => void;
    onSessionFinished?: (result: "synced" | "queued" | "offline") => void;
    onSyncSuccess?: () => void;
    onConflict?: () => void;
    onError?: (message: string) => void;
    /** D6 — tras guardar serie/ronda en confirm (notas por slot). */
    afterStepConfirm?: () => Promise<void>;
}
