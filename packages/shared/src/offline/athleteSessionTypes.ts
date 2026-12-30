/**
 * athleteSessionTypes.ts — Tipos para cola offline de ejecución atleta (F1 + F5).
 */

import type { SessionBlockExerciseUpdate } from "../types/sessionProgramming";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "../types/athleteRunReference";
import type { AthleteRunInputMode } from "../utils/athlete/buildAthleteRunSteps";

export interface AthleteFlatExercise {
    /** ID estable para UI (puede repetir blockExerciseId en multi-serie legacy). */
    stepKey: string;
    blockExerciseId: number;
    /**
     * SessionBlock.id de la estructura. En sesiones legacy sintéticas es negativo
     * (`useSessionStructureView` usa -1): entonces `blockExerciseId` es un
     * SessionExercise.id y el payload debe usar `session_exercise_id` (B-25).
     */
    sessionBlockId?: number | null;
    /** ID catálogo ejercicio (progress tracking / PR). */
    exerciseId: number;
    name: string;
    blockName: string | null;
    groupKind: string | null;
    setLabel: string;
    setIndex: number;
    totalSetsInSlot: number;
    plannedLabel: string;
    prescribedEffortCharacter?: import("../types/sessionProgramming").EffortCharacter | null;
    prescribedEffortValue?: number | null;
    /** Peso planificado de esta serie (kg), null si no prescrito. */
    plannedWeight: number | null;
    /** Segundos planificados (plancha, hold), null si no aplica. */
    plannedDurationSeconds: number | null;
    inputMode: AthleteRunInputMode;
    defaultWeight: number;
    defaultReps: number;
    restSeconds: number | null;
    defaultRpe: number | null;
    /** URL de vídeo demostrativo (null si no disponible). */
    videoUrl: string | null;
    /** Series ya registradas en backend para esta fila. */
    loggedSets: number;
    /** Contexto V05 Fase B — opcional en snapshots offline antiguos. */
    badgeLabel?: string;
    groupId?: string;
    roundIndex?: number;
    roundTotal?: number | null;
    slotLabel?: string;
    instruction?: string;
}

/** Snapshot de sesión persistido al abrir (lectura offline). */
export interface AthleteSessionSnapshot {
    sessionId: number;
    clientId: number;
    sessionName: string;
    flatExercises: AthleteFlatExercise[];
    savedAt: number;
    /** Ejecuciones registradas localmente (defaults intra-sesión offline). */
    localExecutions?: LocalSetExecution[];
    /** El plazo cerró y se descartó trabajo que solo estaba en el móvil. */
    registrationWindowDiscarded?: boolean;
    /** blocks o legacy: el drenaje del portal elige el endpoint del registro agregado. */
    structureSource?: "blocks" | "legacy";
}

/** Registro local derivado de una ejecución en cola o sync reciente. */
export interface LocalSetExecution {
    step_key: string;
    exercise_id: number;
    weight_kg: number | null;
    reps: number | null;
    rpe: number | null;
    effort_character?: string | null;
    effort_value?: number | null;
    set_index?: number | null;
    round_index?: number | null;
    slot_label?: string | null;
    group_kind?: string | null;
    rounds_completed?: number | null;
    total_seconds?: number | null;
    performed_at: number;
}

/** Entrada en cola de logs de ejercicio pendientes de sync (legacy agregado). */
export interface PendingExerciseLog {
    id: string;
    sessionId: number;
    blockExerciseId: number;
    payload: SessionBlockExerciseUpdate;
    ts: number;
    retryCount: number;
    /** El servidor devolvió 4xx. Distinto de pendiente de enviar. */
    rejected?: boolean;
}

/** Cola F3e — POST run-context/executions por step_key. */
export interface PendingExecutionLog {
    id: string;
    sessionId: number;
    stepKey: string;
    payload: AthleteRunExecutionCreate;
    ts: number;
    retryCount: number;
    rejected?: boolean;
}

/** Cola D6 — PUT run-context/exercise-notes por block_exercise_id. */
export interface PendingAthleteExerciseNoteLog {
    id: string;
    sessionId: number;
    blockExerciseId: number;
    athleteNote: string | null;
    ts: number;
    retryCount: number;
    rejected?: boolean;
}

/** Cola F4 — POST run-context/timed-results por group_id / step_key. */
export interface PendingTimedResultLog {
    id: string;
    sessionId: number;
    stepKey: string;
    payload: AthleteRunTimedResultCreate;
    ts: number;
    retryCount: number;
    rejected?: boolean;
}

/** Sesión marcada como completada offline. */
export interface PendingSessionComplete {
    sessionId: number;
    ts: number;
}

/** Campos de logger tocados; solo aparecen las claves que el atleta cambió. */
export interface AthleteLoggerDraftSlotFields {
    weight?: number | null;
    reps?: number;
    durationSeconds?: number;
    effortValue?: number | null;
}

export interface AthleteLoggerDraftSingleFields {
    weight?: number | null;
    reps?: number;
    rpe?: number | null;
}

/**
 * Borrador local del guiado. No es un registro: no entra en la cola ni cuenta como hecho.
 * La clave incluye userId para que otra persona en el mismo aparato no lo vea.
 */
export interface AthleteLoggerDraft {
    id: string;
    userId: number;
    sessionId: number;
    stepKey: string;
    updatedAt: number;
    loggingRest?: boolean;
    timedClose?: boolean;
    single?: AthleteLoggerDraftSingleFields;
    slots?: Record<string, AthleteLoggerDraftSlotFields>;
    roundRpe?: number | null;
    amrapRounds?: number;
    amrapPartialReps?: Record<string, number>;
    emomAsPlanned?: boolean | null;
    emomAthleteNote?: string;
    emomFinishedEarly?: boolean;
    emomIntervalIndex?: number;
    forTimeTotalSeconds?: number;
    notes?: Record<string, string>;
}

export interface AthleteSessionSyncAdapter {
    updateExercise: (
        blockExerciseId: number,
        data: SessionBlockExerciseUpdate,
        sessionId?: number
    ) => Promise<void>;
    completeSession: (sessionId: number) => Promise<void>;
    postExecution: (payload: AthleteRunExecutionCreate) => Promise<void>;
    postTimedResult: (payload: AthleteRunTimedResultCreate) => Promise<void>;
    putExerciseNote: (payload: import("../utils/athlete/athleteExerciseNoteUtils").AthleteExerciseNoteUpsert) => Promise<void>;
}

export class AthleteSyncConflictError extends Error {
    readonly status = 409;

    constructor(message = "Conflicto al sincronizar. Revisa la sesión con tu entrenador.") {
        super(message);
        this.name = "AthleteSyncConflictError";
    }
}
