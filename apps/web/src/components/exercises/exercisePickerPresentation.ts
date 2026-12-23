/**
 * exercisePickerPresentation.ts — Copy y clases de las filas del selector de ejercicios.
 *
 * Contexto: ExercisePickerRow y ExercisePickerAlternativesView (selector del constructor
 * de sesión). H7: cuatro estados. H11: ninguno impide añadir.
 * Tope y conflicto articular = destructive en tinte glass; no verificable y sin comprobar
 * = warning en tinte glass y con texto (nunca solo color); sin hallazgo = añadir.
 * Notas de mantenimiento: receta de tinte de DESIGN_PREMIUM §3.1 (borde /30-/40, fondo
 * /10-/20); sin colores sueltos en el componente.
 *
 * @author Frontend Team
 * @since @nexia/shared 2.0.0 (H4)
 */

import type { AlternativesEmptyReason } from "@nexia/shared/types/engineSafety";
import { cn } from "@/lib/utils";
import { WARNING_NOTICE_SURFACE_CLASS } from "@/components/ui/feedback/alertPresentation";

export const EXERCISE_PICKER_COPY = {
    unsafeBadge: "LESIÓN",
    unverifiableBadge: "SIN VERIFICAR",
    exceedsBadge: "TOPE",
    unsafeTitle: "Conflicto con la lesión",
    unverifiableTitle: "No se puede comprobar con la lesión",
    exceedsTitle: "Supera el tope de carga axial",
    unsafeFallback: "Conflicto con una lesión activa",
    unverifiableFallback: "El ejercicio no tiene acciones articulares en el catálogo.",
    exceedsFallback:
        "Supera el tope fijado. La carga axial es una categoría estimada del catálogo, no una medida clínica.",
    showAlternatives: "Ver alternativas",
    addWithCaution: "Añadir con precaución",
    addUnverified: "Añadir sin verificar",
    batchFailed:
        "No se pudo comprobar la seguridad. Los ejercicios quedan sin comprobar; puedes añadirlos igualmente.",
    retry: "Reintentar",
    catalogFailed: "No se pudo cargar la lista de ejercicios.",
    uncheckedBadge: "SIN COMPROBAR",
    uncheckedLabel: "Seguridad sin comprobar",
    injuryBanner: "Ejercicios con hallazgo marcados.",
} as const;

export const EXERCISE_PICKER_INJURY_BANNER = cn(
    "mx-3 mt-3 flex items-start gap-2 rounded-md border p-2 text-xs text-foreground",
    WARNING_NOTICE_SURFACE_CLASS
);

export const EXERCISE_PICKER_ROW =
    "flex min-h-touch w-full items-center gap-2 rounded-md px-2 text-left transition-colors hover:bg-surface-2";

/** Lista virtualizada (PERF-7 FE-2): solo se montan las filas visibles. */
export const EXERCISE_PICKER_LIST_SCROLL = "flex-1 overflow-y-auto px-3 py-3 min-h-0 scrollbar-primary";
export const EXERCISE_PICKER_LIST_CANVAS = "relative w-full";
export const EXERCISE_PICKER_LIST_ITEM = "absolute left-0 top-0 w-full";
export const EXERCISE_PICKER_LETTER = "block pb-1 text-[11px] font-bold text-primary/70";
export const EXERCISE_PICKER_LETTER_GAP = "pt-3";
export const EXERCISE_PICKER_ROW_SLOT = "pb-0.5";
/** Estimaciones iniciales; la altura real se mide (las filas con aviso se expanden). */
export const EXERCISE_PICKER_ESTIMATED_LETTER_PX = 32;
export const EXERCISE_PICKER_ESTIMATED_ROW_PX = 46;
export const EXERCISE_PICKER_OVERSCAN = 8;

export const EXERCISE_PICKER_ROW_FLAGGED = "cursor-pointer opacity-90";

export const EXERCISE_PICKER_ROW_NAME = "flex-1 truncate text-xs";

export const EXERCISE_PICKER_ROW_ADD_ICON = "h-3.5 w-3.5 shrink-0 text-muted-foreground";

export const EXERCISE_PICKER_ROW_ICON = "h-3 w-3 shrink-0";

export const EXERCISE_PICKER_ROW_ICON_UNSAFE = cn(EXERCISE_PICKER_ROW_ICON, "text-destructive");

export const EXERCISE_PICKER_ROW_ICON_UNVERIFIABLE = cn(EXERCISE_PICKER_ROW_ICON, "text-warning");

const BADGE = "rounded px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide ring-1";

export const EXERCISE_PICKER_BADGE_UNSAFE = cn(
    BADGE,
    "bg-destructive/20 text-destructive ring-destructive/40"
);

export const EXERCISE_PICKER_BADGE_UNVERIFIABLE = cn(BADGE, "bg-warning/15 text-warning ring-warning/40");

/** Sin comprobar (falló el lote): texto explícito, nunca el «+» de un ejercicio seguro. */
export const EXERCISE_PICKER_BADGE_UNCHECKED = cn(BADGE, "bg-warning/10 text-warning ring-warning/30");

export const EXERCISE_PICKER_BADGE_EXCEEDS = cn(
    BADGE,
    "bg-destructive/20 text-destructive ring-destructive/40"
);

const DETAIL = "mx-1 mb-1 space-y-2 rounded-md border p-2";

export const EXERCISE_PICKER_DETAIL_UNSAFE = cn(
    DETAIL,
    "border-destructive/30 bg-destructive/10 text-destructive"
);

export const EXERCISE_PICKER_DETAIL_UNVERIFIABLE = cn(
    DETAIL,
    WARNING_NOTICE_SURFACE_CLASS,
    "text-foreground [&_svg]:text-warning"
);

export const EXERCISE_PICKER_DETAIL_HEAD = "flex items-start gap-2";

export const EXERCISE_PICKER_DETAIL_BODY = "min-w-0";

export const EXERCISE_PICKER_DETAIL_ICON = "mt-0.5 h-3.5 w-3.5 shrink-0";

export const EXERCISE_PICKER_DETAIL_TITLE = "text-[11px] font-semibold";

export const EXERCISE_PICKER_DETAIL_TEXT = "text-[11px] leading-snug opacity-80";

export const EXERCISE_PICKER_DETAIL_ACTIONS = "flex flex-col gap-2";

const ACTION =
    "inline-flex w-full items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors";

export const EXERCISE_PICKER_ACTION_ALTERNATIVES = cn(
    ACTION,
    "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20"
);

export const EXERCISE_PICKER_ACTION_CAUTION = cn(
    ACTION,
    "border-warning/40 bg-warning/10 text-warning hover:bg-warning/20"
);

export const EXERCISE_PICKER_BATCH_ALERT = "mx-3 mt-2 text-xs";

/** Copy del estado vacío de «Alternativas sin hallazgo» según el motivo del backend. */
export function getAlternativesEmptyCopy(reason: AlternativesEmptyReason): {
    title: string;
    subtitle?: string;
} {
    switch (reason) {
        case "injury_filter":
            return {
                title:
                    "Con la lesión activa de este cliente, no hay otro ejercicio seguro que trabaje los mismos músculos de forma compatible.",
                subtitle:
                    "Revisa su perfil de lesiones o elige otro ejercicio para esta serie.",
            };
        case "score_threshold":
            return {
                title:
                    "No encontramos sustitutos automáticos con buen encaje para este ejercicio.",
                subtitle:
                    "Prueba otro ejercicio del mismo grupo muscular o el que sueles usar como alternativa.",
            };
        case "no_pool":
            return {
                title:
                    "En la biblioteca no hay otro ejercicio con los mismos músculos principales.",
                subtitle:
                    "Elige otro ejercicio para la sesión o avisa si falta alguno en la biblioteca.",
            };
        case "joint_catalog":
            return {
                title:
                    "No podemos proponer sustitutos automáticos porque faltan datos técnicos del movimiento en la biblioteca.",
                subtitle:
                    "Elige otro ejercicio manualmente o contacta con soporte si crees que debería haber alternativas.",
            };
        case "manual_empty":
            return {
                title:
                    "Las alternativas que tenías guardadas para este ejercicio no son compatibles con la lesión actual del cliente.",
                subtitle: "Elige otro ejercicio o actualiza sus alternativas habituales.",
            };
        default:
            return {
                title: "No hay alternativas seguras sugeridas para este ejercicio.",
                subtitle: "Prueba otro ejercicio o revisa el perfil del cliente.",
            };
    }
}
