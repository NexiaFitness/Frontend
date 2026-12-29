/**
 * athleteRunProgressSteps.ts — Alineación run steps (buildAthleteRunSteps) con BE-1 progress.
 *
 * Propósito: mapas de progress, skip M9 y estado UI de paso guardado vs editado.
 * Contexto: portal atleta guiado (FE-4/FE-5) y registro al final (FE-3).
 * Notas de mantenimiento: claves canónicas solo vía catálogo/fixture v1; no persistir `-round-*`.
 * `isRunStepResolved` mira esas claves de catálogo, no la clave UI de la ronda.
 *
 * @author Frontend Team
 * @since v8.3.0
 */

import type { AthleteRunProgress, AthleteRunRecordStatus } from "../../types/athleteRunProgress";
import type { AthleteRunStep } from "./buildAthleteRunSteps";

const RESOLVED: AthleteRunRecordStatus[] = ["registered", "not_performed"];

export function buildProgressStatusMap(
    progress: AthleteRunProgress | null | undefined
): Map<string, AthleteRunRecordStatus | "pending"> {
    const map = new Map<string, AthleteRunRecordStatus | "pending">();
    if (!progress) return map;

    for (const row of progress.steps) {
        map.set(row.step_key, row.status);
    }
    for (const block of progress.blocks) {
        for (const key of block.pending_step_keys) {
            if (!map.has(key)) map.set(key, "pending");
        }
        for (const key of block.expected_step_keys) {
            if (!map.has(key)) map.set(key, "pending");
        }
    }
    return map;
}

/** Claves BE-1 que un paso UI del guiado puede persistir. */
export function collectProgressKeysForRunStep(step: AthleteRunStep): string[] {
    const keys: string[] = [step.stepKey];

    if (step.kind === "timed_block") {
        if (step.slots?.length) {
            for (const slot of step.slots) keys.push(slot.stepKey);
        }
        if (step.emomIntervals?.length) {
            for (const interval of step.emomIntervals) {
                for (const slot of interval.slots) keys.push(slot.stepKey);
            }
        }
        if (step.forTimeRounds?.length) {
            for (const round of step.forTimeRounds) {
                for (const slot of round.slots) keys.push(slot.stepKey);
            }
        }
        return [...new Set(keys)];
    }

    if (step.slots?.length) {
        for (const slot of step.slots) keys.push(slot.stepKey);
    }
    return [...new Set(keys)];
}

export function isProgressKeyResolved(
    stepKey: string,
    statusMap: Map<string, AthleteRunRecordStatus | "pending">
): boolean {
    const status = statusMap.get(stepKey);
    if (status == null || status === "pending") return false;
    return RESOLVED.includes(status);
}

/**
 * Claves que el catálogo BE-1 guarda para este paso.
 * La ronda (`-round-n`) es solo UI: el servidor registra los huecos.
 */
export function catalogProgressKeysForRunStep(step: AthleteRunStep): string[] {
    if (step.kind === "group_round") {
        return [...new Set((step.slots ?? []).map((slot) => slot.stepKey))];
    }
    if (step.kind === "timed_block") {
        return [step.stepKey];
    }
    return [step.stepKey];
}

export function isRunStepResolved(
    step: AthleteRunStep,
    progress: AthleteRunProgress | null | undefined
): boolean {
    if (!progress) return false;
    const keys = catalogProgressKeysForRunStep(step);
    if (keys.length === 0) return false;
    const statusMap = buildProgressStatusMap(progress);
    return keys.every((k) => isProgressKeyResolved(k, statusMap));
}

/**
 * Primer índice de paso UI sin resolver. Si todos resueltos → runSteps.length.
 */
export function findFirstPendingStepIndex(
    runSteps: readonly AthleteRunStep[],
    progress: AthleteRunProgress | null | undefined
): number {
    if (!progress || runSteps.length === 0) return 0;
    for (let i = 0; i < runSteps.length; i += 1) {
        if (!isRunStepResolved(runSteps[i], progress)) return i;
    }
    return runSteps.length;
}

export function allRunStepsResolved(
    runSteps: readonly AthleteRunStep[],
    progress: AthleteRunProgress | null | undefined
): boolean {
    return findFirstPendingStepIndex(runSteps, progress) >= runSteps.length;
}

/**
 * Preview / CTA: el guiado ya tiene algún paso resuelto.
 * Si todos están resueltos y la sesión sigue abierta, también hay que continuar
 * hasta Finalizar: no se puede volver a ofrecer «Empezar».
 */
/**
 * Barra del guiado: un paso sin guardar no cuenta como hecho.
 * En una sesión de un solo paso, el 100 % solo aparece al registrarlo.
 */
export function runSessionProgressPercent(
    stepIndex: number,
    totalSteps: number,
    currentStepResolved: boolean
): number {
    if (totalSteps <= 0) return 0;
    const completed = currentStepResolved ? stepIndex + 1 : stepIndex;
    const clamped = Math.min(Math.max(completed, 0), totalSteps);
    return (clamped / totalSteps) * 100;
}

export function shouldOfferContinueAthleteRun(
    runSteps: readonly AthleteRunStep[],
    progress: AthleteRunProgress | null | undefined
): boolean {
    if (!progress || runSteps.length === 0) return false;
    return runSteps.some((step) => isRunStepResolved(step, progress));
}

export function collectResolvedStepKeysFromProgress(
    progress: AthleteRunProgress | null | undefined
): Set<string> {
    const out = new Set<string>();
    if (!progress) return out;
    for (const row of progress.steps) {
        if (RESOLVED.includes(row.status)) out.add(row.step_key);
    }
    return out;
}

export function isRunStepTouchedForProgress(
    step: AthleteRunStep,
    touchedKeys: ReadonlySet<string>
): boolean {
    if (touchedKeys.has(step.stepKey)) return true;
    return collectProgressKeysForRunStep(step).some((key) => touchedKeys.has(key));
}

/**
 * El guardado ya persistió la edición: deja de contar como pendiente.
 * Sin esto el último paso sigue ofreciendo «Guardar» y nunca «Finalizar sesión».
 */
export function releasePersistedRunStepTouch(
    touchedKeys: Set<string>,
    step: AthleteRunStep | undefined
): void {
    if (!step) return;
    for (const key of collectProgressKeysForRunStep(step)) {
        touchedKeys.delete(key);
    }
}

/** Marca paso guiado (y claves de progress) como editado — evita skip M9 solo-peso. */
export function touchRunStepKeysForPersist(
    touchedKeys: Set<string>,
    step: AthleteRunStep | undefined
): void {
    if (!step) return;
    touchedKeys.add(step.stepKey);
    for (const key of collectProgressKeysForRunStep(step)) {
        touchedKeys.add(key);
    }
}

export function shouldSkipRunStepPersist(
    step: AthleteRunStep,
    progress: AthleteRunProgress | null | undefined,
    touchedKeys: ReadonlySet<string>
): boolean {
    if (!progress) return false;
    if (!isRunStepResolved(step, progress)) return false;
    return !isRunStepTouchedForProgress(step, touchedKeys);
}

/** UI guiado: paso considerado guardado solo si no hay edición pendiente (B2 / M9). */
export function isRunStepSavedForUi(
    step: AthleteRunStep | undefined,
    stepKey: string | undefined,
    savedStepKeys: ReadonlySet<string>,
    progress: AthleteRunProgress | null | undefined,
    touchedKeys: ReadonlySet<string>
): boolean {
    if (!stepKey || !step) return false;
    if (isRunStepTouchedForProgress(step, touchedKeys)) return false;
    if (savedStepKeys.has(stepKey)) return true;
    if (!progress || !isRunStepResolved(step, progress)) return false;
    return !isRunStepTouchedForProgress(step, touchedKeys);
}

/** Permite re-guardar tras confirmación local si el atleta editó reps/RPE/tiempo (B2). */
export function canPersistRunStepAfterLocalComplete(
    flatStepKey: string,
    runStep: AthleteRunStep | undefined,
    completedStepKeys: ReadonlySet<string>,
    touchedKeys: ReadonlySet<string>
): boolean {
    if (!completedStepKeys.has(flatStepKey)) return true;
    if (!runStep) return false;
    return isRunStepTouchedForProgress(runStep, touchedKeys);
}
