/**
 * athleteRunEffortFields.ts — Construye el POST de esfuerzo y el copy de lectura (B-23).
 */

import type { EffortCharacter } from "../../types/sessionProgramming";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "../../types/athleteRunReference";
import { parsePrescribedEffortFromPlannedLabel } from "./athleteRunPrescribedEffort";

export type RunLoggedEffortScale = "rir" | "rpe";

export interface RunLoggedEffortInput {
    scale: RunLoggedEffortScale | null;
    value: number | null;
}

export function resolveRunLoggedEffortScale(
    prescribedCharacter: EffortCharacter | null | undefined,
    legacyRpe: number | null
): RunLoggedEffortScale | null {
    if (prescribedCharacter === "rir" || prescribedCharacter === "rpe") {
        return prescribedCharacter;
    }
    if (legacyRpe != null) return "rpe";
    return null;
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

export function effortFromPlannedLabel(
    plannedLabel: string | null | undefined,
    effortValue: number | null
): RunLoggedEffortInput {
    const prescribed = parsePrescribedEffortFromPlannedLabel(plannedLabel ?? "");
    const scale =
        resolveRunLoggedEffortScale(prescribed.character, null) ??
        (effortValue != null ? "rir" : null);
    return {
        scale,
        value: effortValue,
    };
}

export function applyBlockEffortToTimedPayload(
    payload: AthleteRunTimedResultCreate,
    plannedLabel: string,
    effortValue: number | null
): AthleteRunTimedResultCreate {
    const effort = effortFromPlannedLabel(plannedLabel, effortValue);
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

export function effortFromFlatExercise(
    exercise: { plannedLabel: string; defaultRpe?: number | null },
    effortValue: number | null
): RunLoggedEffortInput {
    const prescribed = parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel);
    return {
        scale: resolveRunLoggedEffortScale(prescribed.character, exercise.defaultRpe ?? null),
        value: effortValue,
    };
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