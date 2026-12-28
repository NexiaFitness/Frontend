/**
 * athleteRunEffortFields.ts — Construye el POST de esfuerzo y el copy de lectura (B-23).
 * Una sola regla de escala: prescribedCharacter + surface (set | timed_block).
 */

import type { EffortCharacter } from "../../types/sessionProgramming";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "../../types/athleteRunReference";
import { parsePrescribedEffortFromPlannedLabel } from "./athleteRunPrescribedEffort";

export type RunLoggedEffortScale = "rir" | "rpe";

export type RunEffortSurface = "set" | "timed_block";

export interface RunLoggedEffortInput {
    scale: RunLoggedEffortScale | null;
    value: number | null;
}

/** Escala mostrada y persistida — no usa defaultRpe ni texto de pauta en el guardado. */
export function resolveRunEffortScale(args: {
    prescribedCharacter: EffortCharacter | null;
    surface: RunEffortSurface;
}): RunLoggedEffortScale {
    if (args.prescribedCharacter === "rir" || args.prescribedCharacter === "rpe") {
        return args.prescribedCharacter;
    }
    return args.surface === "timed_block" ? "rpe" : "rir";
}

export function buildRunLoggedEffort(args: {
    prescribedCharacter: EffortCharacter | null;
    surface: RunEffortSurface;
    value: number | null;
}): RunLoggedEffortInput {
    if (args.value == null) {
        return { scale: null, value: null };
    }
    return {
        scale: resolveRunEffortScale({
            prescribedCharacter: args.prescribedCharacter,
            surface: args.surface,
        }),
        value: args.value,
    };
}

export function applyRunEffortToExecutionPayload(
    payload: AthleteRunExecutionCreate,
    effort: RunLoggedEffortInput
): AthleteRunExecutionCreate {
    if (effort.value == null || effort.scale == null) {
        return {
            ...payload,
            rpe: undefined,
            effort_character: undefined,
            effort_value: undefined,
        };
    }

    if (effort.scale === "rir") {
        return {
            ...payload,
            rpe: undefined,
            effort_character: "rir",
            effort_value: effort.value,
        };
    }

    return {
        ...payload,
        rpe: effort.value,
        effort_character: "rpe",
        effort_value: effort.value,
    };
}

export function applyBlockEffortToTimedPayload(
    payload: AthleteRunTimedResultCreate,
    effort: RunLoggedEffortInput
): AthleteRunTimedResultCreate {
    if (effort.value == null || effort.scale == null) {
        return {
            ...payload,
            effort_character: undefined,
            effort_value: undefined,
        };
    }
    return {
        ...payload,
        effort_character: effort.scale,
        effort_value: effort.value,
    };
}

export function prescribedCharacterForRunEffort(exercise: {
    plannedLabel: string;
    prescribedEffortCharacter?: EffortCharacter | null;
}): EffortCharacter | null {
    const c = exercise.prescribedEffortCharacter;
    if (c === "rir" || c === "rpe") return c;
    return parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel).character;
}

export function effortFromFlatExercise(
    exercise: {
        plannedLabel: string;
        prescribedEffortCharacter?: EffortCharacter | null;
    },
    effortValue: number | null
): RunLoggedEffortInput {
    return buildRunLoggedEffort({
        prescribedCharacter: prescribedCharacterForRunEffort(exercise),
        surface: "set",
        value: effortValue,
    });
}

export function effortFromPlannedLabel(
    plannedLabel: string | null | undefined,
    effortValue: number | null,
    surface: RunEffortSurface = "timed_block"
): RunLoggedEffortInput {
    const prescribed = parsePrescribedEffortFromPlannedLabel(plannedLabel ?? "");
    return buildRunLoggedEffort({
        prescribedCharacter: prescribed.character,
        surface,
        value: effortValue,
    });
}

export function formatLoggedEffortLine(input: {
    effort_character?: string | null;
    effort_value?: number | null;
    effort_source?: string | null;
    rpe?: number | null;
}): string | null {
    const character = input.effort_character;
    const value = input.effort_value;
    if (character === "rir" && value != null) {
        return value >= 5 ? "dejó 5 o más en reserva" : `dejó ${value} en reserva`;
    }
    if (character === "rpe" && value != null) {
        return `RPE ${value}`;
    }
    if (input.rpe != null) {
        if (input.effort_source === "legacy_unlabeled") {
            return `RPE ${input.rpe}. Puede que lo rellenara la app, no tú.`;
        }
        return `RPE ${input.rpe}`;
    }
    return null;
}

export function resolveRunEffortPickerView(args: {
    prescribedCharacter: EffortCharacter | null;
    surface: RunEffortSurface;
}): { scale: RunLoggedEffortScale; folded: boolean } {
    const scale = resolveRunEffortScale(args);
    const folded =
        args.prescribedCharacter !== "rir" && args.prescribedCharacter !== "rpe";
    return { scale, folded };
}