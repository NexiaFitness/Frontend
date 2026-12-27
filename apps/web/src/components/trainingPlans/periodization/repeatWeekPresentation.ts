/**
 * repeatWeekPresentation.ts — Textos y clases de «Repetir semana».
 *
 * Contexto: RepeatWeekModal.
 *
 * @author Frontend Team
 * @since 10.6.0
 */

import { formatSessionsSkippedPastMessage } from "@nexia/shared";
import { cn } from "@/lib/utils";

export const REPEAT_WEEK_COPY = {
    title: (week: string) => `Repetir ${week}`,
    description: "Copia sus días de entreno y sus sesiones a otras semanas del bloque.",
    targets: "¿A qué semanas?",
    noTargets: "Este bloque no tiene más semanas por delante a las que copiarla.",
    conflictTitle: "Ya hay sesiones en las semanas elegidas",
    conflictBody:
        "Si sigues, se borran todas las sesiones de esas semanas que el atleta no ha empezado y se ponen las copias. Las que ya tienen registros no se tocan.",
    submit: "Repetir semana",
    replace: "Borrar y repetir",
} as const;

export const REPEAT_WEEK_OPTIONS = "flex flex-wrap gap-2";
export const REPEAT_WEEK_ACTIONS = "flex items-center justify-end gap-2 pt-2";

export function repeatWeekOptionClass(isSelected: boolean): string {
    return cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-xs transition-colors",
        "focus-within:ring-2 focus-within:ring-primary",
        isSelected
            ? "border-primary bg-primary/10 text-primary"
            : "border-border bg-surface text-muted-foreground hover:bg-accent",
    );
}

export interface WeekRepeatedSummary {
    copied_week_ordinals: number[];
    sessions_copied: number;
    sessions_skipped: number;
    sessions_skipped_past?: number;
}

function plural(count: number, one: string, many: string): string {
    return `${count} ${count === 1 ? one : many}`;
}

export function buildWeekRepeatedToast(result: WeekRepeatedSummary): string {
    const past = result.sessions_skipped_past ?? 0;
    const occupied = result.sessions_skipped - past;
    const parts = [
        `Semana repetida en ${plural(result.copied_week_ordinals.length, "semana", "semanas")}, con ${plural(result.sessions_copied, "sesión copiada", "sesiones copiadas")}.`,
        occupied > 0
            ? `${plural(occupied, "sesión no se copió", "sesiones no se copiaron")}: el día ya está ocupado o queda fuera del bloque.`
            : null,
        formatSessionsSkippedPastMessage(past),
    ];
    return parts.filter(Boolean).join(" ");
}
