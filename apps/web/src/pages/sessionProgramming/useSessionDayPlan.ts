/**
 * useSessionDayPlan.ts — Qué pide el plan ese día y cuánto cubre lo que hay en el constructor.
 *
 * Contexto: lo comparten CreateSession y EditSession. Junta recomendaciones del día, fases del plan,
 * volumen del borrador, carga del bloque y cualidades.
 * Notas de mantenimiento: usa `currentData`, no `data`: al cambiar de fecha o de cliente no se
 * enseña lo del día anterior mientras llega lo nuevo. Fuera del plan no se pide nada del plan.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { useMemo } from "react";
import { resolveSessionBlockQualitySlugs } from "@nexia/shared";
import { useGetPhysicalQualitiesQuery } from "@nexia/shared/api/catalogsApi";
import { useGetPeriodBlocksQuery } from "@nexia/shared/api/periodBlocksApi";
import {
    useGetActivePlanByClientQuery,
    useGetTrainingPlanRecommendationsQuery,
} from "@nexia/shared/api/trainingPlansApi";
import { useGetSessionRecommendationsQuery } from "@nexia/shared/api/trainingSessionsApi";
import { useSessionVolumeIntensityPrefill } from "@nexia/shared/hooks/sessionProgramming/useSessionVolumeIntensityPrefill";
import { useWeeklyClientVolumePanel } from "@nexia/shared/hooks/sessionProgramming/useWeeklyClientVolumePanel";
import { buildSessionDayGoals } from "@nexia/shared/training/sessionDayGoals";
import type { WeeklyClientVolumePanelIntent } from "@nexia/shared/training/weeklyVolumePanelModel";
import type { SessionLoadDraftExerciseIn } from "@nexia/shared/types/sessionLoad";
import { getCatalogQualityColor } from "@nexia/shared/utils/physicalQualityColors";
import {
    buildStructureGapViewModel,
    resolveSessionDayPhaseContext,
    SESSION_DAY_CONTEXT_COPY,
    type SessionDayPhaseContext,
} from "@/components/sessions/sessionDayContextPresentation";

export interface UseSessionDayPlanParams {
    clientId: number | null;
    trainerId: number;
    sessionDate: string;
    /** Plan al que pertenece la sesión; null fuera del plan. */
    planId: number | null;
    followsPlan: boolean;
    plannedVolume: number;
    draftExercises: SessionLoadDraftExerciseIn[];
    intent: WeeklyClientVolumePanelIntent;
    /** Sesión que se edita: no se suma a sí misma en la semana. */
    sessionId?: number;
    periodBlockId?: number | null;
}

export function useSessionDayPlan({
    clientId,
    trainerId,
    sessionDate,
    planId,
    followsPlan,
    plannedVolume,
    draftExercises,
    intent,
    sessionId,
    periodBlockId,
}: UseSessionDayPlanParams) {
    const hasClient = clientId != null && clientId > 0;
    const canAsk = followsPlan && hasClient && trainerId > 0 && Boolean(sessionDate);

    const recommendations = useGetSessionRecommendationsQuery(
        { client_id: clientId ?? 0, session_date: sessionDate, trainer_id: trainerId },
        { skip: !canAsk },
    );
    const dayResponse = canAsk ? recommendations.currentData : undefined;
    const blocksQuery = useGetPeriodBlocksQuery(planId ?? 0, { skip: !followsPlan || !planId });
    const periodBlocks = followsPlan && planId ? blocksQuery.currentData : undefined;
    const { data: catalog } = useGetPhysicalQualitiesQuery();
    const { data: clientRecommendations } = useGetTrainingPlanRecommendationsQuery(
        { clientId: clientId ?? 0 },
        { skip: !hasClient },
    );

    /* Solo le importa a una sesión suelta: si ese día hay plan o no. */
    const { currentData: planOfDay } = useGetActivePlanByClientQuery(
        { clientId: clientId ?? 0, sessionDate },
        { skip: followsPlan || !hasClient },
    );

    const phase = useMemo((): SessionDayPhaseContext | null => {
        const context = resolveSessionDayPhaseContext({
            response: dayResponse,
            sessionDate,
            periodBlocks,
            sessionLinkedToPlan: planId != null,
        });
        // El servidor busca el plan por cliente y fecha: puede ser otro distinto al de la sesión.
        const activePlanId = context?.kind === "in_phase" ? context.response.recommendations.training_plan_id : null;
        if (planId != null && activePlanId != null && activePlanId !== planId) {
            return {
                kind: "plan_not_current",
                title: SESSION_DAY_CONTEXT_COPY.planNotCurrentTitle,
                body: SESSION_DAY_CONTEXT_COPY.planNotCurrentBody,
            };
        }
        // Sin la lista de fases todavía no se sabe si faltan o si la fecha cae fuera.
        return context?.kind === "plan_no_phases" && periodBlocks == null ? null : context;
    }, [dayResponse, sessionDate, periodBlocks, planId]);

    const day = phase?.kind === "in_phase" ? phase.response.recommendations : null;
    const countsInPlan = followsPlan && phase?.kind !== "plan_not_current";

    const load = useSessionVolumeIntensityPrefill({
        clientId,
        sessionDate,
        trainerId,
        enabled: hasClient && trainerId > 0,
        followsPlan: countsInPlan,
    });

    const volume = useWeeklyClientVolumePanel({
        clientId,
        sessionDateYmd: sessionDate,
        plannedVolume1to10: plannedVolume,
        recommendationsComplete: clientRecommendations?.status === "complete",
        volumeMaxSets:
            clientRecommendations?.status === "complete"
                ? clientRecommendations.recommendations.volume.max_sets
                : null,
        excludeTrainingSessionId: sessionId,
        includeStandalone: true,
        draftExercises,
        intent,
        followsPlan: countsInPlan,
    });

    const goals = useMemo(
        () =>
            buildSessionDayGoals({
                rows: volume.rows,
                sessionWeekday: volume.sessionWeekday,
                dayPatterns: day?.movement_patterns ?? [],
                missingDayPatterns: volume.isReady ? volume.missingDayPatterns : null,
            }),
        [volume.rows, volume.sessionWeekday, volume.isReady, volume.missingDayPatterns, day],
    );

    const blockQualitySlugs = useMemo(
        () =>
            followsPlan
                ? resolveSessionBlockQualitySlugs({
                      sessionRecommendations: dayResponse,
                      sessionDate,
                      periodBlocks,
                      periodBlock: periodBlocks?.find((block) => block.id === periodBlockId) ?? null,
                  })
                : [],
        [followsPlan, dayResponse, sessionDate, periodBlocks, periodBlockId],
    );

    const qualities = useMemo(
        () =>
            (day?.quality_mix ?? []).map(({ slug, name, percentage }) => ({
                slug,
                name,
                percentage,
                colorHex: getCatalogQualityColor(slug, catalog ?? []).hex,
            })),
        [day, catalog],
    );

    return {
        /** Fase del plan para ese día; null fuera de fase, fuera del plan o mientras carga. */
        day,
        phaseAlert: phase && phase.kind !== "in_phase" ? { title: phase.title, body: phase.body } : null,
        phaseKind: phase?.kind ?? null,
        structureGap: useMemo(() => (day ? buildStructureGapViewModel(day, sessionDate) : null), [day, sessionDate]),
        /** Plan activo ese día en una sesión suelta: null si no hay, undefined si no se sabe. */
        activePlanName: planOfDay && (planOfDay.display_name || planOfDay.name),
        periodBlocks: periodBlocks ?? [],
        goals,
        volume,
        load,
        blockQualitySlugs,
        qualities,
        isLoading: volume.isLoading || (canAsk && recommendations.isFetching && !dayResponse),
    };
}

export type SessionDayPlan = ReturnType<typeof useSessionDayPlan>;
