/**
 * formatTrainerEffort.ts — Esfuerzo del entrenador, cada lado con su escala.
 *
 * Contexto: el objetivo y lo hecho no se mezclan. Un 75 % RM no se llama RPE.
 * Lo antiguo sin escala se marca: puede que lo rellenara la app, no el atleta.
 */

const LEGACY_NOTE = "Puede que lo rellenara la app, no el atleta.";

export function formatTrainerPrescribedEffort(
    character: string | null | undefined,
    value: number | null | undefined,
): string | null {
    if (value == null || !Number.isFinite(value)) return null;
    if (character === "rir") return value >= 5 ? "RIR 5 o más" : `RIR ${value}`;
    if (character === "rpe") return `RPE ${value}`;
    if (character === "pct_rm") return `${value} % del máximo`;
    if (character === "velocity_loss") return `pérdida de velocidad ${value} %`;
    return `${value}, sin escala`;
}

export function formatTrainerPerformedEffort(row: {
    rpe?: number | null;
    effort_character?: string | null;
    effort_value?: number | null;
    effort_source?: string | null;
}): string | null {
    if (row.effort_source === "legacy_unlabeled") {
        const value = row.effort_value ?? row.rpe;
        if (value == null) return null;
        return `RPE ${value}. ${LEGACY_NOTE}`;
    }
    if (row.effort_character === "rir" && row.effort_value != null) {
        return row.effort_value >= 5 ? "RIR 5 o más" : `RIR ${row.effort_value}`;
    }
    if (row.effort_character === "rpe" && row.effort_value != null) {
        return `RPE ${row.effort_value}`;
    }
    if (row.rpe != null && row.effort_character == null) {
        return `RPE ${row.rpe}. ${LEGACY_NOTE}`;
    }
    return null;
}
