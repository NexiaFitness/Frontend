/**
 * Combina GET weekly-by-muscle, Fase B POST validate-draft (borrador), recomendaciones
 * y computeTargetWeeklySets. Toda la composición numérica vive aquí.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useGetWeeklySessionLoadByMuscleQuery } from "../../api/clientsApi";
import { useValidateSessionLoadDraftMutation } from "../../api/sessionLoadApi";
import { computeTargetWeeklySets } from "../../training/weeklyVolumeTarget";
import {
    buildWeeklyVolumePanelRows,
    mapSessionLoadDraftRowToPanelInput,
    mapWeeklySavedRowToPanelInput,
    type WeeklyClientVolumePanelIntent,
    type WeeklyVolumePanelApiRowInput,
    type WeeklyVolumePanelRowModel,
} from "../../training/weeklyVolumePanelModel";
import type { SessionLoadDraftExerciseIn, SessionLoadDraftValidateOut, WeeklyLoadCoverageStatus, WeeklySessionPlannedLoadSliceOut } from "../../types/sessionLoad";
import { addDaysToYmd, formatWeekRangeLabelEs, mondayOfIsoWeekContaining, sundayOfWeekFromMondayYmd } from "../../utils/isoWeekRange";
import { formatConstructorDayLabel } from "../../training/weeklyVolumePanelPresentation";

function serializeDraftExercises(draft: SessionLoadDraftExerciseIn[] | undefined): string {
    return JSON.stringify(draft ?? []);
}

/**
 * Debounce del borrador para POST validate-draft.
 * Vacío → flush inmediato (sin esperar delay) para no mostrar datos obsoletos.
 */
function useDebouncedDraftKey(draft: SessionLoadDraftExerciseIn[] | undefined, delay: number): string {
    const live = draft ?? [];
    const rawKey = serializeDraftExercises(live);
    const [debouncedKey, setDebouncedKey] = useState(rawKey);

    useEffect(() => {
        if (live.length === 0) {
            setDebouncedKey("[]");
            return;
        }
        const id = setTimeout(() => setDebouncedKey(rawKey), delay);
        return () => clearTimeout(id);
    }, [rawKey, live.length, delay]);

    return debouncedKey;
}

export interface UseWeeklyClientVolumePanelParams {
    clientId: number | null | undefined;
    sessionDateYmd: string;
    /** Entero 1–10 (slider volumen sesión). */
    plannedVolume1to10: number;
    recommendationsComplete: boolean;
    volumeMaxSets: number | null | undefined;
    excludeTrainingSessionId?: number | null;
    excludeStandaloneSessionId?: number | null;
    includeStandalone?: boolean;
    /** Borrador constructor; si hay líneas (tras debounce) se usa POST validate-draft y el FE calcula estado. */
    draftExercises?: SessionLoadDraftExerciseIn[];
    draftDebounceMs?: number;
    /**
     * create_session y edit_session con fecha: superficie de hoy (validate-draft),
     * también con el constructor vacío, para los patrones que faltan.
     * Sin fecha de sesión se mantiene el GET semanal de consulta.
     */
    intent?: WeeklyClientVolumePanelIntent;
    /**
     * false en una sesión fuera del plan: ni objetivos ni patrones, aunque el cliente tenga un
     * plan ese día. El servidor busca el plan por cliente y fecha, así que no se le mandan.
     */
    followsPlan?: boolean;
}

export interface UseWeeklyClientVolumePanelResult {
    weekStart: string | null;
    weekEnd: string | null;
    weekLabel: string;
    rows: WeeklyVolumePanelRowModel[];
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    hasClient: boolean;
    intent: WeeklyClientVolumePanelIntent;
    /** True cuando el panel refleja el borrador del constructor (no acumulado semanal). */
    usesDraftProjection: boolean;
    axialScore: import("../../types/engineSafety").AxialScoreResponse | null;
    safetyFlags: import("../../types/engineSafety").ExerciseSafetyResponse[];
    weeklyTarget: number | null;
    /** H4: calentamiento excluido, líneas sin series y ejercicios sin mapeo (borrador o semana). */
    volumeNotes: import("../../types/sessionLoad").VolumeNotesOut | null;
    coverageStatus: WeeklyLoadCoverageStatus | null;
    sessionsInWeek: number | null;
    expectedTrainingDays: number | null;
    sessionSlices: WeeklySessionPlannedLoadSliceOut[];
    priorWeekRows: import("../../types/sessionLoad").WeeklyMusclePlannedLoadRowOut[];
    priorWeekLabel: string;
    showWeeklyConsultExtras: boolean;
    /** 1=lunes … 7=domingo. Null si el borrador aún no respondió. */
    sessionWeekday: number | null;
    missingDayPatterns: import("../../types/sessionLoad").MissingDayPatternOut[];
    /** El servidor ya respondió para este cliente, día y tipo de sesión. */
    isReady: boolean;
    /** Repite el cálculo del borrador tras un fallo. */
    retry: () => void;
    /** «mar 17». Vacío si la fecha no parsea. */
    dayLabel: string;
}

export function useWeeklyClientVolumePanel(
    params: UseWeeklyClientVolumePanelParams
): UseWeeklyClientVolumePanelResult {
    const intent = params.intent ?? "edit_session";
    const followsPlan = params.followsPlan !== false;

    const weekStart = useMemo(
        () => mondayOfIsoWeekContaining(params.sessionDateYmd),
        [params.sessionDateYmd]
    );

    const targetCenter = useMemo(() => {
        if (!followsPlan || !params.recommendationsComplete || params.volumeMaxSets == null) {
            return null;
        }
        const maxSets = Number(params.volumeMaxSets);
        const level = Math.min(10, Math.max(1, Math.round(params.plannedVolume1to10)));
        return computeTargetWeeklySets(maxSets, level);
    }, [
        followsPlan,
        params.recommendationsComplete,
        params.volumeMaxSets,
        params.plannedVolume1to10,
    ]);

    const clientId = params.clientId ?? null;
    const liveDraft = params.draftExercises ?? [];
    const hasLiveDraft = liveDraft.length > 0;

    const skipWeeklyQuery =
        !clientId ||
        clientId <= 0 ||
        !weekStart ||
        intent === "create_session";

    const q = useGetWeeklySessionLoadByMuscleQuery(
        {
            clientId: clientId!,
            weekStart: weekStart!,
            excludeTrainingSessionId: params.excludeTrainingSessionId ?? undefined,
            excludeStandaloneSessionId: params.excludeStandaloneSessionId ?? undefined,
            includeStandalone: params.includeStandalone,
            includeSessionBreakdown: intent === "edit_session" && !hasLiveDraft,
        },
        { skip: skipWeeklyQuery }
    );

    const priorWeekStart = useMemo(
        () => (weekStart ? addDaysToYmd(weekStart, -7) : null),
        [weekStart]
    );

    const skipPriorWeekQuery =
        skipWeeklyQuery || !priorWeekStart || hasLiveDraft || intent !== "edit_session";

    const priorQ = useGetWeeklySessionLoadByMuscleQuery(
        {
            clientId: clientId!,
            weekStart: priorWeekStart!,
            includeStandalone: params.includeStandalone,
        },
        { skip: skipPriorWeekQuery }
    );

    const liveDraftKey = serializeDraftExercises(liveDraft);

    const debounceMs = params.draftDebounceMs ?? 400;
    const debouncedDraftKey = useDebouncedDraftKey(params.draftExercises, debounceMs);
    const debouncedDraft = useMemo((): SessionLoadDraftExerciseIn[] => {
        try {
            const parsed = JSON.parse(debouncedDraftKey) as SessionLoadDraftExerciseIn[];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }, [debouncedDraftKey]);

    const debouncePending = hasLiveDraft && debouncedDraftKey !== liveDraftKey;
    const hasDebouncedDraft = debouncedDraft.length > 0;

    const [validateDraft, { isLoading: isValidatingDraft }] =
        useValidateSessionLoadDraftMutation();
    const [projection, setProjection] = useState<{
        contextKey: string;
        data: SessionLoadDraftValidateOut;
    } | null>(null);
    /** Otro cliente, otro día u otro tipo de sesión: lo calculado antes no vale. */
    const contextKey = `${clientId}:${params.sessionDateYmd}:${followsPlan}`;
    const draftProjection = projection?.contextKey === contextKey ? projection.data : null;
    const [attempt, setAttempt] = useState(0);
    const [draftError, setDraftError] = useState(false);
    const reqId = useRef(0);
    const daySurface = Boolean(params.sessionDateYmd) && Boolean(clientId) && Boolean(weekStart);

    useEffect(() => {
        if (!clientId || !weekStart) {
            reqId.current += 1;
            setProjection(null);
            setDraftError(false);
            return;
        }
        if (!hasDebouncedDraft && !params.sessionDateYmd) {
            reqId.current += 1;
            setProjection(null);
            setDraftError(false);
            return;
        }
        const id = ++reqId.current;
        setDraftError(false);
        const volumeLevel = Math.min(10, Math.max(1, Math.round(params.plannedVolume1to10)));
        validateDraft({
            client_id: clientId,
            week_start: weekStart,
            training_session_id: params.excludeTrainingSessionId ?? null,
            exclude_standalone_session_id: params.excludeStandaloneSessionId ?? null,
            include_standalone: params.includeStandalone !== false,
            draft_exercises: debouncedDraft,
            volume_level: followsPlan ? volumeLevel : null,
            session_date: followsPlan ? params.sessionDateYmd : null,
        })
            .unwrap()
            .then((res) => {
                if (reqId.current === id) {
                    setProjection({ contextKey, data: res });
                }
            })
            .catch(() => {
                if (reqId.current === id) {
                    setProjection(null);
                    setDraftError(true);
                }
            });
    }, [
        clientId,
        weekStart,
        debouncedDraftKey,
        hasDebouncedDraft,
        validateDraft,
        params.plannedVolume1to10,
        params.excludeTrainingSessionId,
        params.excludeStandaloneSessionId,
        params.includeStandalone,
        params.sessionDateYmd,
        followsPlan,
        contextKey,
        attempt,
    ]);

    const usesDraftProjection = daySurface;

    const apiRowsForPanel = useMemo((): WeeklyVolumePanelApiRowInput[] => {
        if (daySurface) {
            // Al editar se mantiene lo último calculado hasta que llega lo nuevo: el panel no salta.
            if (!draftProjection) return [];
            return draftProjection.rows.map((r) => mapSessionLoadDraftRowToPanelInput(r));
        }

        if (intent === "edit_session") {
            return (q.data?.rows ?? []).map((r) => mapWeeklySavedRowToPanelInput(r));
        }

        return [];
    }, [
        daySurface,
        intent,
        draftProjection,
        q.data?.rows,
    ]);

    const effectiveTargetCenter = useMemo(() => {
        if (!followsPlan) return null;
        if (draftProjection?.weekly_target && (hasLiveDraft || daySurface)) {
            return draftProjection.weekly_target;
        }
        return targetCenter;
    }, [followsPlan, hasLiveDraft, daySurface, draftProjection?.weekly_target, targetCenter]);

    const rows = useMemo(() => {
        return buildWeeklyVolumePanelRows(
            apiRowsForPanel,
            effectiveTargetCenter,
            daySurface ? draftProjection?.session_weekday ?? null : null,
        );
    }, [apiRowsForPanel, effectiveTargetCenter, daySurface, draftProjection?.session_weekday]);

    const weekEnd =
        ((hasLiveDraft || daySurface) && draftProjection?.week_end) ||
        q.data?.week_end ||
        sundayOfWeekFromMondayYmd(weekStart ?? "") ||
        null;

    const weekLabel = useMemo(
        () => formatWeekRangeLabelEs(weekStart, weekEnd),
        [weekStart, weekEnd]
    );

    const isLoading =
        (intent === "edit_session" && !daySurface && !hasLiveDraft && q.isLoading) ||
        (daySurface && !draftProjection && !draftError);

    const showDraftSafety = daySurface && draftProjection != null;

    const showWeeklyConsultExtras =
        intent === "edit_session" && !daySurface && !hasLiveDraft && !debouncePending;

    const priorWeekLabel = useMemo(() => {
        if (!priorWeekStart) return "";
        const priorEnd = sundayOfWeekFromMondayYmd(priorWeekStart);
        return formatWeekRangeLabelEs(priorWeekStart, priorEnd);
    }, [priorWeekStart]);

    return {
        weekStart,
        weekEnd,
        weekLabel,
        rows,
        isLoading,
        isFetching:
            q.isFetching || priorQ.isFetching || (daySurface && (debouncePending || isValidatingDraft)),
        isError: daySurface ? draftError : q.isError,
        hasClient: !!clientId && clientId > 0,
        intent,
        usesDraftProjection,
        axialScore: showDraftSafety ? draftProjection?.axial_score ?? null : null,
        safetyFlags: showDraftSafety ? draftProjection?.safety_flags ?? [] : [],
        weeklyTarget: effectiveTargetCenter,
        volumeNotes: showDraftSafety
            ? draftProjection?.volume_notes ?? null
            : showWeeklyConsultExtras
              ? q.data?.volume_notes ?? null
              : null,
        coverageStatus: showWeeklyConsultExtras ? q.data?.coverage_status ?? null : null,
        sessionsInWeek: showWeeklyConsultExtras ? q.data?.sessions_in_week ?? null : null,
        expectedTrainingDays: showWeeklyConsultExtras
            ? q.data?.expected_training_days ?? null
            : null,
        sessionSlices: showWeeklyConsultExtras ? q.data?.session_slices ?? [] : [],
        priorWeekRows: showWeeklyConsultExtras ? priorQ.data?.rows ?? [] : [],
        priorWeekLabel,
        showWeeklyConsultExtras,
        sessionWeekday: daySurface ? draftProjection?.session_weekday ?? null : null,
        missingDayPatterns: daySurface ? draftProjection?.missing_day_patterns ?? [] : [],
        isReady: draftProjection != null,
        retry: () => setAttempt((n) => n + 1),
        dayLabel: formatConstructorDayLabel(params.sessionDateYmd),
    };
}
