/**
 * sessionDayContextPresentation.ts — Fase del plan y huecos de estructura de un día (B1, G22).
 */

import { isoDayOfWeekFromDateISO, labelPhysicalQualitySlug } from "@nexia/shared";
import type { PlanPeriodBlock } from "@nexia/shared/types/planningCargas";
import type {
    SessionDayRecommendations,
    SessionRecommendationsResponse,
} from "@nexia/shared/types/sessionRecommendations";

export const SESSION_DAY_CONTEXT_COPY = {
    mixTitle: "Prioridad relativa del bloque",
    mixHint:
        "Orientación de intención para esta fase. No indica un reparto automático de series, minutos ni ejercicios.",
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
    configureWeekCta: "Configurar estructura de esta semana",
    configureWeekHint:
        "Esta semana del bloque aún no tiene días de entreno definidos. Configúrala para ver qué toca entrenar.",
    incompleteBlockHint:
        "El bloque tiene {configured} de {total} semanas con estructura definida.",
    dayWithoutPatternsHint:
        "Este día está en la estructura semanal pero aún no tiene patrones de movimiento. Configúralos para ver qué toca entrenar.",
    restDayTitle: "Este día no toca entrenar",
    restDayHint: "La semana está configurada y este día queda libre. Puedes montar la sesión igualmente.",
    restDayCta: "Ver la semana",
} as const;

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
    /** `info` si el día es libre; `warning` si falta algo por configurar. */
    tone: "info" | "warning";
    message: string;
    detail: string | null;
    cta: string;
    configurePath: string | null;
}

/** La semana está configurada y el día no figura en ella, ni siquiera como día sin patrones. */
function isRestDay(rec: SessionDayRecommendations, sessionDate: string): boolean {
    const gaps = rec.structure_coverage?.days_without_patterns;
    const dayOfWeek = isoDayOfWeekFromDateISO(sessionDate);
    if (!gaps || dayOfWeek == null) return false;
    return !gaps.some((gap) => gap.week === rec.block_week_ordinal && gap.dow === dayOfWeek);
}

export function buildStructureGapViewModel(
    rec: SessionDayRecommendations,
    sessionDate: string,
): StructureGapViewModel {
    const patterns = rec.movement_patterns ?? [];
    const weekOrdinal = rec.block_week_ordinal;
    const configurePath = buildWeeklyStructurePath(
        rec.training_plan_id,
        rec.period_block_id,
        weekOrdinal,
    );
    const warn = (message: string): StructureGapViewModel => ({
        show: true,
        tone: "warning",
        message,
        detail: null,
        cta: SESSION_DAY_CONTEXT_COPY.configureWeekCta,
        configurePath,
    });
    const nothing: StructureGapViewModel = { ...warn(""), show: false };

    if (patterns.length > 0) return nothing;

    if (
        rec.current_week_has_structure === true &&
        rec.current_day_has_patterns === false
    ) {
        if (!isRestDay(rec, sessionDate)) return warn(SESSION_DAY_CONTEXT_COPY.dayWithoutPatternsHint);
        return {
            show: true,
            tone: "info",
            message: SESSION_DAY_CONTEXT_COPY.restDayTitle,
            detail: SESSION_DAY_CONTEXT_COPY.restDayHint,
            cta: SESSION_DAY_CONTEXT_COPY.restDayCta,
            configurePath,
        };
    }

    if (rec.current_week_has_structure === false && weekOrdinal != null) {
        return warn(SESSION_DAY_CONTEXT_COPY.configureWeekHint);
    }

    if (
        rec.has_complete_weekly_structure === false &&
        rec.configured_week_count != null &&
        rec.calendar_week_count != null
    ) {
        return warn(
            SESSION_DAY_CONTEXT_COPY.incompleteBlockHint
                .replace("{configured}", String(rec.configured_week_count))
                .replace("{total}", String(rec.calendar_week_count)),
        );
    }

    return nothing;
}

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
