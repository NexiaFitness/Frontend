/**
 * Lectura de esfuerzo desde GET progress (B-23) — conservar escala al corregir sin tocar.
 */

import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "../../types/athleteRunReference";
import type { AthleteRunProgressStep } from "../../types/athleteRunProgress";
import type { EffortCharacter } from "../../types/sessionProgramming";
import {
    applyBlockEffortToTimedPayload,
    applyRunEffortToExecutionPayload,
    buildRunLoggedEffort,
    type RunEffortSurface,
    type RunLoggedEffortInput,
    type RunLoggedEffortScale,
    prescribedCharacterForRunEffort,
} from "./athleteRunEffortFields";
import { parsePrescribedEffortFromPlannedLabel } from "./athleteRunPrescribedEffort";

export type StoredEffortScale = RunLoggedEffortScale | "legacy_unlabeled" | null;

export interface LoggedEffortSnapshot {
    scale: StoredEffortScale;
    value: number | null;
}

export function readLoggedEffortSnapshot(
    saved?: AthleteRunProgressStep | null
): LoggedEffortSnapshot {
    if (!saved) return { scale: null, value: null };
    if (saved.effort_character === "rir" || saved.effort_character === "rpe") {
        const value = saved.effort_value;
        if (value == null || !Number.isFinite(value)) {
            return { scale: null, value: null };
        }
        return { scale: saved.effort_character, value };
    }
    if (saved.rpe != null && Number.isFinite(saved.rpe)) {
        return { scale: "legacy_unlabeled", value: saved.rpe };
    }
    return { scale: null, value: null };
}

/** Escala del picker si el atleta no ha tocado el campo. */
export function effortPickerScaleForSnapshot(
    preserved: LoggedEffortSnapshot,
    prescribedCharacter: EffortCharacter | null
): EffortCharacter | null {
    if (preserved.scale === "rir" || preserved.scale === "rpe") {
        return preserved.scale;
    }
    if (preserved.scale === "legacy_unlabeled") {
        return "rpe";
    }
    if (prescribedCharacter === "rir" || prescribedCharacter === "rpe") {
        return prescribedCharacter;
    }
    return null;
}

export interface ResolveEffortUpsertInput {
    touched: boolean;
    uiValue: number | null;
    preserved: LoggedEffortSnapshot;
    exercise: {
        plannedLabel: string;
        prescribedEffortCharacter?: EffortCharacter | null;
    };
    surface: RunEffortSurface;
    /** Escala mostrada en el picker (legacy → RPE); si tocó, guardar con la misma escala. */
    pickerCharacter?: EffortCharacter | null;
}

export type ResolvedEffortUpsert =
    | { kind: "none" }
    | { kind: "legacy_rpe"; value: number }
    | { kind: "labeled"; effort: RunLoggedEffortInput };

/** Si no tocó esfuerzo → réplica exacta del servidor; si tocó → reglas B-23 de pauta/surface. */
export function resolveEffortForUpsert(input: ResolveEffortUpsertInput): ResolvedEffortUpsert {
    if (!input.touched) {
        if (input.preserved.value == null) return { kind: "none" };
        if (input.preserved.scale === "legacy_unlabeled") {
            return { kind: "legacy_rpe", value: input.preserved.value };
        }
        if (input.preserved.scale === "rir" || input.preserved.scale === "rpe") {
            return {
                kind: "labeled",
                effort: {
                    scale: input.preserved.scale,
                    value: input.preserved.value,
                },
            };
        }
        return { kind: "none" };
    }

    if (input.uiValue == null) return { kind: "none" };

    const pickerScale =
        input.pickerCharacter ??
        effortPickerScaleForSnapshot(
            input.preserved,
            prescribedCharacterForRunEffort(input.exercise)
        );

    return {
        kind: "labeled",
        effort: buildRunLoggedEffort({
            prescribedCharacter: pickerScale,
            surface: input.surface,
            value: input.uiValue,
        }),
    };
}

export function resolveLogEffortPickerCharacter(args: {
    preserved?: LoggedEffortSnapshot | null;
    prescribedEffortCharacter?: EffortCharacter | null;
    plannedLabel?: string | null;
}): EffortCharacter | null {
    const prescribed =
        args.prescribedEffortCharacter ??
        parsePrescribedEffortFromPlannedLabel(args.plannedLabel ?? "").character;
    return effortPickerScaleForSnapshot(
        args.preserved ?? { scale: null, value: null },
        prescribed
    );
}

export function applyResolvedEffortToExecutionPayload(
    payload: AthleteRunExecutionCreate,
    resolved: ResolvedEffortUpsert
): AthleteRunExecutionCreate {
    if (resolved.kind === "none") {
        return applyRunEffortToExecutionPayload(payload, { scale: null, value: null });
    }
    if (resolved.kind === "legacy_rpe") {
        return {
            ...payload,
            rpe: resolved.value,
            effort_character: undefined,
            effort_value: undefined,
        };
    }
    return applyRunEffortToExecutionPayload(payload, resolved.effort);
}

export function applyResolvedEffortToTimedPayload(
    payload: AthleteRunTimedResultCreate,
    resolved: ResolvedEffortUpsert
): AthleteRunTimedResultCreate {
    if (resolved.kind === "none") {
        return applyBlockEffortToTimedPayload(payload, { scale: null, value: null });
    }
    if (resolved.kind === "legacy_rpe") {
        return applyBlockEffortToTimedPayload(payload, {
            scale: "rpe",
            value: resolved.value,
        });
    }
    return applyBlockEffortToTimedPayload(payload, resolved.effort);
}

export function resolveTimedBlockEffortForUpsert(input: {
    touched: boolean;
    uiValue: number | null;
    preserved: LoggedEffortSnapshot;
    plannedLabel: string;
    prescribedEffortCharacter?: EffortCharacter | null;
    pickerCharacter?: EffortCharacter | null;
}): ResolvedEffortUpsert {
    return resolveEffortForUpsert({
        touched: input.touched,
        uiValue: input.uiValue,
        preserved: input.preserved,
        exercise: {
            plannedLabel: input.plannedLabel,
            prescribedEffortCharacter: input.prescribedEffortCharacter,
        },
        surface: "timed_block",
        pickerCharacter: input.pickerCharacter,
    });
}