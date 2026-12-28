/**
 * useSessionVolumeIntensityPrefill.ts — Prefill volumen/intensidad sesión (bloque → perfil)
 *
 * Contexto:
 * - Combina GET /training-sessions/recommendations y GET /training-plans/recommendations
 * - Expone valores resueltos para sliders en Create/Edit Session
 * Notas de mantenimiento: dentro del plan no se da por cargado el 5 por defecto mientras
 * falta el entrenador. Ese 5 coincide con el arranque del formulario y dispararía el cálculo
 * antes de conocer el bloque.
 *
 * @author Frontend Team
 * @since Fase E volumen/intensidad unificado
 */

import { useMemo } from "react";
import { useGetTrainingPlanRecommendationsQuery } from "../../api/trainingPlansApi";
import { useGetSessionRecommendationsQuery } from "../../api/trainingSessionsApi";
import {
    resolveSessionVolumeIntensityPrefill,
    type SessionVolumeIntensityBlockReference,
    type SessionVolumeIntensityPrefillSource,
} from "../../training/sessionVolumeIntensityPrefill";
import type { SessionRecommendationsResponse } from "../../types/sessionRecommendations";
import type { TrainingPlanRecommendationsResponse } from "../../types/trainingRecommendations";

export interface UseSessionVolumeIntensityPrefillParams {
    clientId: number | null | undefined;
    sessionDate: string;
    trainerId: number;
    enabled?: boolean;
    /** false en una sesión fuera del plan: el bloque del plan no la rellena; el perfil sí. */
    followsPlan?: boolean;
}

export interface UseSessionVolumeIntensityPrefillResult {
    volume: number;
    intensity: number;
    source: SessionVolumeIntensityPrefillSource;
    blockReference: SessionVolumeIntensityBlockReference | null;
    isLoading: boolean;
}

function extractBlockScales(
    sessionRec: SessionRecommendationsResponse | undefined
): { volume: number | null; intensity: number | null } {
    if (
        !sessionRec ||
        !("has_planned_values" in sessionRec) ||
        !sessionRec.has_planned_values ||
        !sessionRec.recommendations
    ) {
        return { volume: null, intensity: null };
    }
    const rec = sessionRec.recommendations;
    return {
        volume: rec.planned_volume_scale ?? null,
        intensity: rec.planned_intensity_scale ?? null,
    };
}

function extractOnboardingLevels(
    planRec: TrainingPlanRecommendationsResponse | undefined
): { volumeLevel: string | null; intensityLevel: string | null } {
    if (!planRec || planRec.status !== "complete" || !planRec.recommendations) {
        return { volumeLevel: null, intensityLevel: null };
    }
    return {
        volumeLevel: planRec.recommendations.volume?.level ?? null,
        intensityLevel: planRec.recommendations.intensity?.level ?? null,
    };
}

export function useSessionVolumeIntensityPrefill({
    clientId,
    sessionDate,
    trainerId,
    enabled = true,
    followsPlan = true,
}: UseSessionVolumeIntensityPrefillParams): UseSessionVolumeIntensityPrefillResult {
    const hasClient = enabled && !!clientId && clientId > 0;
    const hasDate = !!sessionDate;
    const hasTrainer = trainerId > 0;

    const skipSessionRec = !followsPlan || !hasClient || !hasDate || !hasTrainer;
    const waitingForTrainer = followsPlan && hasClient && hasDate && !hasTrainer;

    const {
        currentData: sessionRec,
        isLoading: isLoadingSessionRec,
        isFetching: isFetchingSessionRec,
    } = useGetSessionRecommendationsQuery(
        {
            client_id: clientId ?? 0,
            session_date: sessionDate,
            trainer_id: trainerId,
        },
        { skip: skipSessionRec }
    );

    const {
        currentData: planRec,
        isLoading: isLoadingPlanRec,
        isFetching: isFetchingPlanRec,
    } = useGetTrainingPlanRecommendationsQuery(
        { clientId: clientId ?? 0 },
        { skip: !hasClient }
    );

    const resolved = useMemo(() => {
        const { volume, intensity } = extractBlockScales(followsPlan ? sessionRec : undefined);
        const { volumeLevel, intensityLevel } = extractOnboardingLevels(planRec);
        return resolveSessionVolumeIntensityPrefill({
            blockVolume: volume,
            blockIntensity: intensity,
            onboardingVolumeLevel: volumeLevel,
            onboardingIntensityLevel: intensityLevel,
        });
    }, [followsPlan, sessionRec, planRec]);

    const isLoading =
        waitingForTrainer ||
        (!skipSessionRec && (isLoadingSessionRec || (isFetchingSessionRec && sessionRec === undefined))) ||
        (hasClient && (isLoadingPlanRec || (isFetchingPlanRec && planRec === undefined)));

    return {
        ...resolved,
        isLoading,
    };
}
