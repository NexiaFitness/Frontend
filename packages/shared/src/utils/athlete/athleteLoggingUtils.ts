/**
 * athleteLoggingUtils.ts — Utilidades compartidas guiado + registro al final (FE-4).
 * Contexto: pasos de peso, reparto AMRAP y autocompletado N6 sin DOM.
 * Notas de mantenimiento: paridad con buildAthleteRunSteps (D-B3: weight_reps + peso opcional).
 * @author Frontend Team
 * @since v8.3.0
 */

import type { AthleteRunInputMode } from "./buildAthleteRunSteps";

export const DEFAULT_BARBELL_STEP_KG = 2.5;
export const DUMBBELL_STEP_KG = 1;

export interface AmrapPartialSlotShape {
    stepKey: string;
    maxReps: number;
    exerciseName?: string;
}

/** Heurística P1-6: paso ±1 kg si el contexto sugiere mancuernas/kettlebell. */
export function resolveWeightIncrementStepKg(input: {
    currentKg: number;
    plannedKg?: number | null;
    referenceKg?: number | null;
}): number {
    const values = [input.currentKg, input.plannedKg, input.referenceKg].filter(
        (value): value is number => value != null && value > 0
    );
    const usesFineStep = values.some((kg) => {
        const mod25 = Math.abs(kg / DEFAULT_BARBELL_STEP_KG - Math.round(kg / DEFAULT_BARBELL_STEP_KG));
        return mod25 > 0.08;
    });
    return usesFineStep ? DUMBBELL_STEP_KG : DEFAULT_BARBELL_STEP_KG;
}

/** Límite API (`AthleteRunExecutionCreate.weight_kg` le=1000). */
export const ATHLETE_MAX_WEIGHT_KG = 1000;

export function clampWeightKg(value: number): number {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.round(value * 100) / 100);
}

/** Peso atleta fuera de rango API (null / vacío permitido). */
export function athleteWeightKgRangeError(value: number | null | undefined): string | null {
    if (value == null) return null;
    if (!Number.isFinite(value)) return "Introduce un peso válido.";
    if (value < 0) return "El peso no puede ser negativo.";
    if (value > ATHLETE_MAX_WEIGHT_KG) {
        return `El peso máximo es ${ATHLETE_MAX_WEIGHT_KG} kg.`;
    }
    return null;
}

export interface SeriesWeightAutofillScope {
    groupKind?: string | null;
    groupId?: string;
    exerciseId: number;
    blockExerciseId: number;
}

/**
 * N6 — clave estable para heredar peso entre series/rondas del mismo slot.
 * En `single_set` cada serie tiene un `blockExerciseId` distinto (línea de programación).
 */
export function resolveSeriesWeightAutofillKey(scope: SeriesWeightAutofillScope): string {
    if (scope.groupKind === "single_set" && scope.groupId) {
        return `single:${scope.groupId}:${scope.exerciseId}`;
    }
    return `block:${scope.blockExerciseId}`;
}

export function parseDecimalInput(raw: string): number | null {
    const normalized = raw.replace(",", ".").trim();
    if (normalized === "") return null;
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : null;
}

/** True when a draft string is complete enough to sync parent state (avoid blur-only commits). */
export function shouldCommitNumericDraftOnChange(
    raw: string,
    allowDecimal: boolean
): boolean {
    const normalized = raw.replace(",", ".").trim();
    if (normalized === "") return false;
    if (!allowDecimal) return /^\d+$/.test(normalized);
    if (normalized.endsWith(".") || raw.trim().endsWith(",")) return false;
    return parseDecimalInput(normalized) != null;
}

/** Reparte reps parciales en orden de ronda (Opción B / 04 §2). */
export function distributeAmrapPartialReps(
    slots: readonly AmrapPartialSlotShape[],
    partialTotal: number
): { partialBySlot: Record<string, number>; suggestsExtraFullRound: boolean } {
    const total = Math.max(0, Math.floor(partialTotal));
    const repsPerRound = slots.reduce((sum, slot) => sum + Math.max(0, slot.maxReps), 0);
    const suggestsExtraFullRound = repsPerRound > 0 && total >= repsPerRound;

    const partialBySlot: Record<string, number> = {};
    let remaining = total;

    for (const slot of slots) {
        if (remaining <= 0) {
            partialBySlot[slot.stepKey] = 0;
            continue;
        }
        const take = Math.min(slot.maxReps, remaining);
        partialBySlot[slot.stepKey] = take;
        remaining -= take;
    }

    return { partialBySlot, suggestsExtraFullRound };
}

/** Texto «= 3 rondas + 10 sentadillas + 2 dominadas» (solo ronda incompleta). */
export function formatAmrapIncompleteRoundBreakdown(
    slots: readonly AmrapPartialSlotShape[],
    partialBySlot: Record<string, number>
): string {
    const parts = slots
        .map((slot) => {
            const reps = partialBySlot[slot.stepKey] ?? 0;
            if (reps <= 0) return null;
            const label = slot.exerciseName?.trim() || slot.stepKey;
            return `${reps} ${label}`;
        })
        .filter((part): part is string => Boolean(part));

    if (parts.length === 0) return "";
    return `= ${parts.join(" + ")}`;
}

/** N6 — copia peso de serie 1 a series siguientes no tocadas (mismo blockExerciseId). */
export function applySeriesWeightAutofill(input: {
    setIndex: number;
    weightKg: number;
    touchedStepKeys: ReadonlySet<string>;
    steps: ReadonlyArray<{ stepKey: string; setIndex: number; blockExerciseId: number }>;
}): string[] {
    if (input.setIndex !== 1 || input.weightKg <= 0) return [];
    const anchor = input.steps.find((step) => step.stepKey && step.setIndex === 1);
    if (!anchor) return [];

    return input.steps
        .filter(
            (step) =>
                step.blockExerciseId === anchor.blockExerciseId &&
                step.setIndex > 1 &&
                !input.touchedStepKeys.has(step.stepKey)
        )
        .map((step) => step.stepKey);
}

export function resolveExecutionFieldsForInputMode(
    inputMode: AthleteRunInputMode,
    values: { weightKg: number | null; reps: number; durationSeconds: number }
): {
    input_mode: AthleteRunInputMode;
    weight_kg?: number | null;
    reps?: number | null;
    duration_seconds?: number | null;
} {
    if (inputMode === "duration") {
        return {
            input_mode: "duration",
            duration_seconds: Math.max(0, values.durationSeconds),
            reps: null,
            weight_kg: null,
        };
    }
    if (inputMode === "reps_only") {
        return {
            input_mode: "reps_only",
            reps: Math.max(0, values.reps),
            weight_kg: null,
        };
    }
    if (values.weightKg == null) {
        return {
            input_mode: "weight_reps",
            weight_kg: null,
            reps: Math.max(0, values.reps),
        };
    }
    const weight = clampWeightKg(values.weightKg);
    return {
        input_mode: "weight_reps",
        weight_kg: weight,
        reps: Math.max(0, values.reps),
    };
}

const BLOCK_SAVE_ERROR_FALLBACK =
    "No se pudo guardar el bloque. Revisa la conexión e inténtalo de nuevo.";

/** Mensaje legible cuando el POST de registro devuelve 422 (p. ej. peso fuera de rango). */
export function formatAthleteBlockSaveError(error: unknown): string {
    if (!error || typeof error !== "object") {
        return BLOCK_SAVE_ERROR_FALLBACK;
    }
    const data = (error as { data?: unknown }).data;
    if (!data || typeof data !== "object") {
        return BLOCK_SAVE_ERROR_FALLBACK;
    }
    const errors = (
        data as { errors?: Array<{ loc?: unknown[]; msg?: string; type?: string }> }
    ).errors;
    if (!Array.isArray(errors)) {
        return BLOCK_SAVE_ERROR_FALLBACK;
    }
    const weightErr = errors.find(
        (entry) => Array.isArray(entry.loc) && entry.loc.includes("weight_kg")
    );
    if (weightErr) {
        return `Peso no válido: el máximo es ${ATHLETE_MAX_WEIGHT_KG} kg. Revisa el valor e inténtalo de nuevo.`;
    }
    return BLOCK_SAVE_ERROR_FALLBACK;
}
