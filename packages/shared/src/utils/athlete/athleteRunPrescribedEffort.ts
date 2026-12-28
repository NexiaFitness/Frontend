/**
 * athleteRunPrescribedEffort.ts — Pauta de esfuerzo visible en el run, sin copiarla al registro.
 * Contexto: B-23. defaultRpe deja de heredar effortValue; la cabecera lee la escala.
 */

import type { EffortCharacter } from "../../types/sessionProgramming";

export function resolveRunDefaultEffort(
    actualEffortValue: number | null | undefined
): number | null {
    return actualEffortValue ?? null;
}

export function formatPrescribedEffortLabel(
    character: EffortCharacter | null | undefined,
    value: number | null | undefined
): string | null {
    if (value == null || !Number.isFinite(value)) return null;
    if (character === "rir") return `RIR ${value}`;
    if (character === "rpe") return `RPE ${value}`;
    if (character === "pct_rm") return `${value}% RM`;
    if (character === "velocity_loss") return `Pérdida vel. ${value}%`;
    return null;
}

/** Copy de cabecera del run: la pauta se lee, no se mete en el campo. */
export function formatPrescribedEffortHeader(
    character: EffortCharacter | null | undefined,
    value: number | null | undefined
): string | null {
    if (value == null || !Number.isFinite(value)) return null;
    if (character === "rir") {
        if (value === 0) return "no dejes ninguna en reserva";
        if (value >= 5) return "deja 5 o más en reserva";
        return `deja ${value} en reserva`;
    }
    if (character === "rpe") return `esfuerzo objetivo ${value}`;
    if (character === "pct_rm") return `${value} % del máximo`;
    if (character === "velocity_loss") return `pérdida de velocidad ${value} %`;
    return null;
}

export function buildAthleteRunPlannedLabel(input: {
    label?: string | null;
    plannedReps?: string | null;
    effortCharacter?: EffortCharacter | null;
    effortValue?: number | null;
    plannedDuration?: number | null;
}): string {
    const parts: string[] = [];
    if (input.label) parts.push(input.label);
    if (input.plannedReps) parts.push(`${input.plannedReps} reps`);
    const effort = formatPrescribedEffortLabel(input.effortCharacter, input.effortValue);
    if (effort) parts.push(effort);
    if (input.plannedDuration != null) parts.push(`${input.plannedDuration}s`);
    return parts.join(" · ") || "Según prescripción";
}

export function prescribedRpeForReferenceQuery(
    character: EffortCharacter | null | undefined,
    value: number | null | undefined
): number | undefined {
    if (character !== "rpe" || value == null) return undefined;
    if (value < 1 || value > 10) return undefined;
    return value;
}

export function prescribedRirForReferenceQuery(
    character: EffortCharacter | null | undefined,
    value: number | null | undefined
): number | undefined {
    if (character !== "rir" || value == null) return undefined;
    if (value < 0 || value > 9) return undefined;
    return value;
}

export function parsePrescribedEffortFromPlannedLabel(plannedLabel: string): {
    character: EffortCharacter | null;
    value: number | null;
} {
    const rir = plannedLabel.match(/RIR\s+(\d+(?:\.\d+)?)/i);
    if (rir) return { character: "rir", value: Number(rir[1]) };
    const rpe = plannedLabel.match(/RPE\s+(\d+(?:\.\d+)?)/i);
    if (rpe) return { character: "rpe", value: Number(rpe[1]) };
    const pct = plannedLabel.match(/(\d+(?:\.\d+)?)%\s*RM/i);
    if (pct) return { character: "pct_rm", value: Number(pct[1]) };
    const vl = plannedLabel.match(/Pérdida vel\.\s+(\d+(?:\.\d+)?)%/i);
    if (vl) return { character: "velocity_loss", value: Number(vl[1]) };
    return { character: null, value: null };
}
