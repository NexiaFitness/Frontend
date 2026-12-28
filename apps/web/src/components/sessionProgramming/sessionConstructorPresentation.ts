/**
 * sessionConstructorPresentation.ts — Copy del Constructor de Sesión (B-20).
 * Una sola fuente para título y vacío; evita «Sesion» sin tilde en UI.
 */

import type { ConstructorRow } from "./constructorTypes";

export const SESSION_CONSTRUCTOR_TITLE = "Constructor de sesión";

export const SESSION_CONSTRUCTOR_EMPTY =
    "Selecciona un bloque de entrenamiento para comenzar a construir tu sesión.";

export const REMOVE_ROW_COPY = {
    chooseTitle: "¿Qué ejercicio quieres eliminar?",
    chooseDescription: "Se quita con todas sus series. El resto del bloque no cambia.",
    confirmTitle: "¿Eliminar ejercicio?",
    confirmDescription: (label: string) => `Se quita «${label}» con todas sus series.`,
    confirmLabel: "Eliminar",
} as const;

export const REMOVE_ROW_OPTIONS_CLASS = "space-y-2";

export const REMOVE_ROW_OPTION_CLASS =
    "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border/60 bg-surface/50 px-3 py-2 text-sm text-foreground has-[:checked]:border-primary/60 has-[:checked]:bg-primary/10";

/** Nombre de una fila: sus ejercicios, o su puesto en el bloque si aún está vacía. */
export function constructorRowLabel(row: ConstructorRow, index: number): string {
    const names = row.exercises.map((ex) => ex.exerciseName.trim()).filter(Boolean);
    return names.length > 0 ? names.join(" + ") : `Ejercicio ${index + 1} (sin elegir)`;
}

/** Una fila sin ejercicio elegido no tiene nada que perder: se quita sin preguntar. */
export function isEmptyConstructorRow(row: ConstructorRow): boolean {
    return row.exercises.every((ex) => ex.exerciseId <= 0);
}
