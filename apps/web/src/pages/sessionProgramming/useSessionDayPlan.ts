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
import { useGetPeriodBlocksQuery } from "@nexia/shared/api/periodBlocksApi";
import { useGetActivePlanByClientQuery } from "@nexia/shared/api/trainingPlansApi";
import { useGetSessionRecommendationsQuery } from "@nexia/shared/api/trainingSessionsApi";
import { useSessionVolumeIntensityPrefill } from "@nexia/shared/hooks/sessionProgramming/useSessionVolumeIntensityPrefill";
import { useWeeklyClientVolumePanel } from "@nexia/shared/hooks/sessionProgramming/useWeeklyClientVolumePanel";
import { constructorLoadReady } from "@nexia/shared/training/constructorLoadReady";
import { buildSessionDayGoals } from "@nexia/shared/training/sessionDayGoals";
import type { WeeklyClientVolumePanelIntent } from "@nexia/shared/training/weeklyVolumePanelModel";
import type { SessionLoadDraftExerciseIn } from "@nexia/shared/types/sessionLoad";
import { getPhysicalQualityColor } from "@nexia/shared/utils/physicalQualityColors";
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
    plannedIntensity: number;
    /** El entrenador ha fijado volumen o intensidad. */
    loadTouched?: boolean;
    /** Edición: la sesión guardada aún no está en el formulario. */
    sessionPending?: boolean;
    /** Carga guardada de la sesión, solo mientras la fecha sigue siendo la original. */
    savedVolume?: number | null;
    savedIntensity?: number | null;
    draftExercises: SessionLoadDraftExerciseIn[];
    intent: WeeklyClientVolumePanelIntent;
    /** Sesión que se edita: no se suma a sí misma en la semana. */
    sessionId?: number;
    periodBlockId?: number | null;
    /** El constructor aún no tiene los ejercicios guardados. */
    draftPending?: boolean;
}

export function useSessionDayPlan({
    clientId,
    trainerId,
    sessionDate,
    planId,
    followsPlan,
    plannedVolume,
    plannedIntensity,
    loadTouched = false,
    sessionPending = false,
    savedVolume = null,
    savedIntensity = null,
    draftExercises,
    intent,
    sessionId,
    periodBlockId,
    draftPending,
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
        enabled: hasClient,
        followsPlan: countsInPlan,
    });

    const loadPending = !constructorLoadReady({
        loadLoading: load.isLoading,
        loadTouched,
        formVolume: plannedVolume,
        formIntensity: plannedIntensity,
        prefillVolume: load.volume,
        prefillIntensity: load.intensity,
        sessionPending,
        savedVolume,
        savedIntensity,
    });

    const volume = useWeeklyClientVolumePanel({
        clientId,
        sessionDateYmd: sessionDate,
        plannedVolume1to10: plannedVolume,
        excludeTrainingSessionId: sessionId,
        includeStandalone: true,
        draftExercises,
        draftPending,
        volumePending: loadPending,
        intent,
        followsPlan: countsInPlan,
    });

    const goals = useMemo(
        () =>
            buildSessionDayGoals({
                rows: volume.rows,
                dayPatterns: day?.movement_patterns ?? [],
                missingDayPatterns: volume.isReady ? volume.missingDayPatterns : null,
            }),
        [volume.rows, volume.isReady, volume.missingDayPatterns, day],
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
                colorHex: getPhysicalQualityColor(slug),
            })),
        [day],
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
        /** Todavía no se sabe el volumen con el que calcular las series ni pintar los medidores. */
        loadPending,
        blockQualitySlugs,
        qualities,
        isLoading: volume.isLoading || (canAsk && recommendations.isFetching && !dayResponse),
    };
}

export type SessionDayPlan = ReturnType<typeof useSessionDayPlan>;
