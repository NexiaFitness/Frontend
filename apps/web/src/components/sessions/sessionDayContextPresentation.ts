/**
 * sessionDayContextPresentation.ts — View-model puro para "Hoy toca" (B1).
 */

import { cn } from "@/lib/utils";
import { formatSessionBlockWeekLabel, labelPhysicalQualitySlug } from "@nexia/shared";
import { PLATFORM_SECTION_LABEL } from "@/components/ui/surface/platformPremiumPresentation";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";
import type {
    SessionDayRecommendations,
    SessionRecommendationsResponse,
} from "@nexia/shared/types/sessionRecommendations";

export const SESSION_DAY_CONTEXT_COPY = {
    title: "Hoy toca",
    subtitle: "Contexto de planificación para esta sesión",
    patternsLabel: "Patrones de movimiento",
    musclesLabel: "Músculos objetivo",
    qualityLabel: "Prioridad de intención",
    mixTitle: "Prioridad relativa del bloque",
    mixHint:
        "Orientación de intención para esta fase. No indica un reparto automático de series, minutos ni ejercicios.",
    volumeLabel: "Volumen",
    intensityLabel: "Intensidad",
    noPlanTitle: "Sin plan activo",
    noPlanBody:
        "Este cliente no tiene un plan de entrenamiento activo para esta fecha. Puedes crear la sesión libremente.",
    planNotCurrentTitle: "Plan no vigente en esta fecha",
    planNotCurrentBody:
        "Esta sesión pertenece a un plan que ya no cubre esta fecha. El plan operativo de hoy puede ser otro o no existir.",
    planNoPhasesTitle: "Plan sin fases de periodización",
    planNoPhasesBody:
        "El programa está activo, pero aún no has definido ninguna fase. Puedes crear la sesión; añade fases en Planificación para periodizar el entrenamiento.",
    outsidePhaseTitle: "Fuera de fase",
    outsidePhaseBody:
        "Esta fecha no cae dentro de ninguna fase del plan. Puedes crear la sesión; no se asignará un bloque de periodización automáticamente.",
    patternsEmptyConfigured:
        "No hay patrones definidos para este día en la estructura semanal.",
    patternsEmptyFree:
        "Puedes crear la sesión libremente y elegir los ejercicios que necesites.",
    musclesEmpty:
        "Los músculos objetivo aparecerán cuando haya patrones configurados para este día.",
    configureWeekCta: "Configurar estructura de esta semana",
    configureWeekHint:
        "La semana {week} del bloque aún no tiene días de entreno definidos. Configúrala para ver qué toca entrenar.",
    incompleteBlockHint:
        "El bloque tiene {configured} de {total} semanas con estructura definida.",
    dayWithoutPatternsHint:
        "Este día está en la estructura semanal pero aún no tiene patrones de movimiento. Configúralos para ver qué toca entrenar.",
} as const;

const METRIC_LABEL_CLASS =
    "text-[10px] font-medium uppercase tracking-wider text-muted-foreground/80";

export { METRIC_LABEL_CLASS };

/** Etiqueta de celda en panel compacto — paridad PLATFORM_SECTION_LABEL. */
export const SESSION_DAY_CONTEXT_FIELD_LABEL = cn(PLATFORM_SECTION_LABEL, "text-[10px]");

/** Icono de sección (primary / cyan premium). */
export const SESSION_DAY_CONTEXT_FIELD_ICON_CLASS = "h-3 w-3 shrink-0 text-primary";

/** Chip músculo objetivo (tinte glass, alineado con PatternBadge sm). */
export const SESSION_DAY_CONTEXT_MUSCLE_CHIP = cn(
    "inline-flex max-w-full items-center rounded-md border border-border/55 bg-surface/45 px-2 py-0.5",
    "text-[11px] font-medium leading-tight text-foreground/90",
);

export const SESSION_DAY_CONTEXT_CHIP_WRAP = "flex flex-wrap gap-1";

export const SESSION_DAY_CONTEXT_QUALITY_MIX_GRID = cn(
    "grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2",
);

export const SESSION_DAY_CONTEXT_METRIC_VALUE = "text-base font-bold tabular-nums sm:text-lg";

export function formatSessionDateLong(isoDate: string): string {
    const d = new Date(isoDate + "T12:00:00");
    return d.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export function formatBlockDateRange(
    start?: string | null,
    end?: string | null,
): string | null {
    if (!start || !end) return null;
    const fmt = (iso: string) => {
        const d = new Date(iso + "T12:00:00");
        return d.toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };
    return `${fmt(start)} – ${fmt(end)}`;
}

export function resolveQualityLabel(
    slug: string,
    catalog: { slug: string; name: string }[],
): string {
    const found = catalog.find((q) => q.slug === slug);
    if (found?.name) return found.name;
    return labelPhysicalQualitySlug(slug);
}

export function resolveQualityLabelsFromRecommendation(
    rec: SessionDayRecommendations,
    catalog: { slug: string; name: string }[],
): string {
    const slugs =
        rec.primary_qualities && rec.primary_qualities.length > 0
            ? rec.primary_qualities
            : [rec.physical_quality];
    return slugs.map((slug) => resolveQualityLabel(slug, catalog)).join(" · ");
}

/** Titular de «Plan del día»: nombre de catálogo, nunca el slug crudo. */
export function resolveDayPlanPrimaryLabel(
    rec: SessionDayRecommendations | null,
    catalog: ReadonlyArray<{ slug: string; name: string }>,
    hasActivePlan?: boolean,
    sessionLinkedToPlan?: boolean,
): string {
    if (rec) {
        return resolveQualityLabelsFromRecommendation(rec, [...catalog]) || "Cualidad libre";
    }
    if (hasActivePlan === false && sessionLinkedToPlan === true) {
        return SESSION_DAY_CONTEXT_COPY.planNotCurrentTitle;
    }
    if (hasActivePlan === false) return "Sin plan activo";
    return "Sin valores planificados";
}

export function isCoPrimaryRecommendation(rec: SessionDayRecommendations): boolean {
    return (
        rec.primary_qualities != null &&
        rec.primary_qualities.length > 1 &&
        rec.primary_quality == null
    );
}

export function buildBlockContextLine(
    rec: SessionDayRecommendations,
    sessionDateISO?: string,
): string | null {
    const occupancyLabel =
        sessionDateISO &&
        rec.period_block_start_date &&
        rec.period_block_end_date
            ? formatSessionBlockWeekLabel({
                  blockStartISO: rec.period_block_start_date,
                  blockEndISO: rec.period_block_end_date,
                  sessionDateISO,
              })
            : null;
    const weekLine =
        occupancyLabel ??
        (rec.block_week_ordinal != null &&
        rec.block_week_count != null &&
        rec.block_week_count > 0
            ? `Semana ${rec.block_week_ordinal} de ${rec.block_week_count}`
            : null);
    const dateRange = formatBlockDateRange(
        rec.period_block_start_date,
        rec.period_block_end_date,
    );
    return [rec.period_block_name, dateRange, weekLine].filter(Boolean).join(" · ") || null;
}

export function buildWeeklyStructurePath(
    trainingPlanId: number | null | undefined,
    periodBlockId: number | null | undefined,
    weekOrdinal?: number | null,
): string | null {
    if (!trainingPlanId || !periodBlockId) return null;
    const base = `/dashboard/training-plans/${trainingPlanId}/period-blocks/${periodBlockId}/weekly-structure`;
    if (weekOrdinal != null && weekOrdinal > 0) {
        return `${base}?week=${weekOrdinal}`;
    }
    return base;
}

export interface StructureGapViewModel {
    show: boolean;
    message: string;
    configurePath: string | null;
}

export function buildStructureGapViewModel(
    rec: SessionDayRecommendations,
): StructureGapViewModel {
    const patterns = rec.movement_patterns ?? [];
    const weekOrdinal = rec.block_week_ordinal;
    const configurePath = buildWeeklyStructurePath(
        rec.training_plan_id,
        rec.period_block_id,
        weekOrdinal,
    );

    if (patterns.length > 0) {
        return { show: false, message: "", configurePath };
    }

    if (
        rec.current_week_has_structure === true &&
        rec.current_day_has_patterns === false
    ) {
        return {
            show: true,
            message: SESSION_DAY_CONTEXT_COPY.dayWithoutPatternsHint,
            configurePath,
        };
    }

    if (rec.current_week_has_structure === false && weekOrdinal != null) {
        return {
            show: true,
            message: SESSION_DAY_CONTEXT_COPY.configureWeekHint.replace(
                "{week}",
                String(weekOrdinal),
            ),
            configurePath,
        };
    }

    if (
        rec.has_complete_weekly_structure === false &&
        rec.configured_week_count != null &&
        rec.calendar_week_count != null
    ) {
        return {
            show: true,
            message: SESSION_DAY_CONTEXT_COPY.incompleteBlockHint
                .replace("{configured}", String(rec.configured_week_count))
                .replace("{total}", String(rec.calendar_week_count)),
            configurePath,
        };
    }

    return { show: false, message: "", configurePath };
}

export type SessionDayPhaseEmptyKind =
    | "no_active_plan"
    | "plan_not_current"
    | "plan_no_phases"
    | "outside_phase";

export type SessionDayPhaseContext =
    | { kind: "no_active_plan"; title: string; body: string }
    | { kind: "plan_not_current"; title: string; body: string }
    | { kind: "plan_no_phases"; title: string; body: string }
    | { kind: "outside_phase"; title: string; body: string }
    | { kind: "in_phase"; response: Extract<
          SessionRecommendationsResponse,
          { has_planned_values: true }
      > };

export interface ResolveSessionDayPhaseContextInput {
    response: SessionRecommendationsResponse | undefined;
    sessionDate: string;
    periodBlocks?: readonly PlanPeriodBlock[];
    sessionLinkedToPlan?: boolean;
}

/**
 * Ramas G22 (R8): permitir crear + aviso fuerte; sin mezclar «sin fases» y «fuera de bloque».
 */
export function resolveSessionDayPhaseContext(
    input: ResolveSessionDayPhaseContextInput,
): SessionDayPhaseContext | null {
    const { response, periodBlocks = [], sessionLinkedToPlan = false } = input;
    if (!response) {
        return null;
    }

    if (!response.has_active_plan) {
        if (sessionLinkedToPlan) {
            return {
                kind: "plan_not_current",
                title: SESSION_DAY_CONTEXT_COPY.planNotCurrentTitle,
                body: SESSION_DAY_CONTEXT_COPY.planNotCurrentBody,
            };
        }
        return {
            kind: "no_active_plan",
            title: SESSION_DAY_CONTEXT_COPY.noPlanTitle,
            body: SESSION_DAY_CONTEXT_COPY.noPlanBody,
        };
    }

    if (isSessionRecommendationsWithValues(response)) {
        return { kind: "in_phase", response };
    }

    if (periodBlocks.length === 0) {
        return {
            kind: "plan_no_phases",
            title: SESSION_DAY_CONTEXT_COPY.planNoPhasesTitle,
            body: SESSION_DAY_CONTEXT_COPY.planNoPhasesBody,
        };
    }

    // Plan con fases pero sin valores para esta fecha (G22): aviso fuerte, crear permitido.
    return {
        kind: "outside_phase",
        title: SESSION_DAY_CONTEXT_COPY.outsidePhaseTitle,
        body: SESSION_DAY_CONTEXT_COPY.outsidePhaseBody,
    };
}

/** Alerta compacta en constructor (modo programa) — mismas ramas que el panel. */
export function sessionDayPhaseContextToProgramAlert(
    ctx: SessionDayPhaseContext | null,
): { title: string; body: string } | null {
    if (
        !ctx ||
        ctx.kind === "no_active_plan" ||
        ctx.kind === "plan_not_current" ||
        ctx.kind === "in_phase"
    ) {
        return null;
    }
    return { title: ctx.title, body: ctx.body };
}

export function isSessionRecommendationsWithValues(
    data: SessionRecommendationsResponse | undefined,
): data is Extract<
    SessionRecommendationsResponse,
    { has_planned_values: true; recommendations: SessionDayRecommendations }
> {
    return Boolean(
        data &&
            data.has_active_plan &&
            "has_planned_values" in data &&
            data.has_planned_values &&
            data.recommendations,
    );
}

export function formatVolumeIntensityScale(
    volumeLevel: number | null | undefined,
    intensityLevel: number | null | undefined,
): string {
    const vol = volumeLevel ?? "—";
    const int = intensityLevel ?? "—";
    return `${vol} / ${int}`;
}
