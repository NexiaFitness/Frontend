/**
 * sessionReviewCheck.ts — Qué falla en la revisión, dicho una vez.
 *
 * Contexto: la revisión enseña primero lo que hay que mirar. Lo que va bien queda
 * en una línea. La lesión no entra aquí: va arriba, con el ejercicio y el motivo.
 */

import type { SessionValidationOut } from "@nexia/shared/types/sessionValidation";
import type { ExerciseSafetyResponse } from "@nexia/shared/types/engineSafety";
import type { WeeklyVolumePanelRowModel } from "@nexia/shared";
import { movementPatternNames } from "@nexia/shared/exercises/movementPatternDisplay";
import { formatWeekAboveUsual, formatWeekShortfall } from "@nexia/shared/training/weekPhrases";

export function sessionReviewFailures(input: {
    validation: SessionValidationOut | null | undefined;
    rows: readonly WeeklyVolumePanelRowModel[];
    coherenceWarnings: readonly { message: string }[];
    planDeviationReasons?: readonly string[];
}): string[] {
    const failures: string[] = [];
    for (const reason of input.planDeviationReasons ?? []) {
        const text = reason.trim();
        if (!text) continue;
        const sentence = text.charAt(0).toUpperCase() + text.slice(1);
        failures.push(sentence.endsWith(".") ? sentence : `${sentence}.`);
    }
    const patterns = input.validation?.patterns;
    if (patterns && patterns.missing.length === 1) {
        failures.push(`Falta un patrón de este día: ${movementPatternNames(patterns.missing)}.`);
    } else if (patterns && patterns.missing.length > 1) {
        failures.push(`Faltan patrones de este día: ${movementPatternNames(patterns.missing)}.`);
    }
    if (patterns && patterns.extra.length > 0) {
        if (patterns.expected.length === 0) {
            failures.push(
                `Este día no tiene patrones en la semana, y la sesión trabaja ${movementPatternNames(patterns.extra)}.`,
            );
        } else {
            failures.push(`Hay patrones que hoy no tocaban: ${movementPatternNames(patterns.extra)}.`);
        }
    }
    const shortfall = formatWeekShortfall([...input.rows]);
    if (shortfall) failures.push(shortfall);
    if (input.validation?.axial_score?.exceeds_threshold) {
        const axial = input.validation.axial_score;
        failures.push(`La carga axial se pasa: ${axial.total_score} de ${axial.threshold}.`);
    }
    for (const warning of input.coherenceWarnings) {
        if (warning.message.trim()) failures.push(warning.message);
    }
    return failures;
}

export function sessionReviewWeekNote(
    rows: readonly WeeklyVolumePanelRowModel[],
): string | null {
    return formatWeekAboveUsual([...rows]);
}

export function sessionReviewOkLine(input: {
    validation: SessionValidationOut | null | undefined;
    safetyFlags: readonly ExerciseSafetyResponse[];
    safetyKnown: boolean;
}): string {
    const parts: string[] = [];
    const patterns = input.validation?.patterns;
    if (patterns && patterns.missing.length === 0 && patterns.extra.length === 0) {
        parts.push("los patrones");
    }
    if (input.validation?.axial_score && !input.validation.axial_score.exceeds_threshold) {
        const axial = input.validation.axial_score;
        parts.push(`la carga axial (${axial.total_score} de ${axial.threshold})`);
    }
    if (input.safetyKnown && input.safetyFlags.length === 0) {
        parts.push("la seguridad");
    }
    if (parts.length === 0) return "Nada más que revisar.";
    if (parts.length === 1) return `Sin avisos en ${parts[0]}.`;
    const last = parts[parts.length - 1];
    return `Sin avisos en ${parts.slice(0, -1).join(", ")} ni ${last}.`;
}

export function injuryReviewLines(
    flags: readonly ExerciseSafetyResponse[],
): string[] {
    return flags
        .filter((flag) => flag.status === "unsafe" || flag.status === "exceeds_limit")
        .map((flag) => {
            const name = flag.exercise_name?.trim() || "Un ejercicio";
            const reason = flag.reason?.trim() || "Hay un aviso de seguridad.";
            return `${name}: ${reason}`;
        });
}
