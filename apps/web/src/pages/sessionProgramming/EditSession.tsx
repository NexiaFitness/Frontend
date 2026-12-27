/**
 * EditSession.tsx — Página para editar una sesión de entrenamiento.
 *
 * Contexto: la parte alta, el constructor y las notas son las mismas piezas que en CreateSession.
 * Los bloques se guardan con una sola llamada (crear, cambiar y borrar a la vez).
 * Notas de mantenimiento: el plan del día vive en useSessionDayPlan; el formulario, en
 * useSessionEditorForm; el constructor, en useSessionConstructorEditor, y la carga de lo guardado,
 * en useSessionBlocksHydration. No devolver esa lógica aquí.
 *
 * @author Frontend Team
 * @since v6.0.0
 * @updated 10.4.0 — «Qué toca» y piezas comunes con CreateSession
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
    listStructureDriftPlannedSessionIds,
    normalizeSessionName,
    shouldReapplyPlannedLoadPrefill,
    useDefaultSessionName,
} from "@nexia/shared";
import { useGetClientQuery, useGetClientTrainingSessionsQuery } from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import { useGetTrainingPlanQuery } from "@nexia/shared/api/trainingPlansApi";
import { useGetTrainingSessionQuery, useUpdateTrainingSessionFullMutation } from "@nexia/shared/api/trainingSessionsApi";
import { useGetWeeklyStructureQuery } from "@nexia/shared/api/weeklyStructureApi";
import { useClientInjuries } from "@nexia/shared/hooks/injuries/useClientInjuries";
import type { RootState } from "@nexia/shared/store";
import { formatLocalDateOnly } from "@nexia/shared/training/activePeriodBlock";
import type { TrainingSessionUpdate } from "@nexia/shared/types/trainingSessions";
import {
    madridTrainerTimeError,
    normalizeSessionTimeForApi,
    sessionTimeToPickerValue,
} from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { getMutationErrorMessage } from "@nexia/shared/utils/errorMessage";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { SessionConstructorSection } from "@/components/sessionProgramming/editor/SessionConstructorSection";
import { SessionDataCard } from "@/components/sessionProgramming/editor/SessionDataCard";
import { SessionEditorHeader } from "@/components/sessionProgramming/editor/SessionEditorHeader";
import {
    buildEditorContextLine,
    SESSION_EDITOR_COPY,
} from "@/components/sessionProgramming/editor/sessionEditorPresentation";
import { SessionNotesSection } from "@/components/sessionProgramming/editor/SessionNotesSection";
import {
    SESSION_PROGRAMMING_FOOTER_ACTIONS,
    SESSION_PROGRAMMING_FOOTER_CANCEL,
    SESSION_PROGRAMMING_FOOTER_PRIMARY,
    SESSION_PROGRAMMING_FOOTER_ROW,
    SESSION_PROGRAMMING_FOOTER_SECONDARY,
    SESSION_PROGRAMMING_FOOTER_SHELL,
    SESSION_PROGRAMMING_FORM_STACK,
    SESSION_PROGRAMMING_GLOW,
    SESSION_PROGRAMMING_LOADING_ROW,
    SESSION_PROGRAMMING_PAGE,
    SESSION_PROGRAMMING_STACK,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";
import {
    STRUCTURE_DRIFT_EDIT_BANNER_BODY,
    STRUCTURE_DRIFT_EDIT_BANNER_TITLE,
} from "@/components/trainingPlans/periodization/structureDriftPresentation";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, useToast } from "@/components/ui/feedback";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { useScrollDashboardWhenReady } from "@/hooks/useScrollDashboardWhenReady";
import { buildReviewNavigationState } from "@/lib/sessionDetailNavigation";
import { mapConstructorRowsToFullUpdateBlocks } from "./mapConstructorToSessionBlocks";
import { SessionDaySection } from "./SessionDaySection";
import { SESSION_TYPES } from "./sessionFormConstants";
import { useSessionBlocksHydration } from "./useSessionBlocksHydration";
import { useSessionConstructorEditor } from "./useSessionConstructorEditor";
import { useSessionDayPlan } from "./useSessionDayPlan";
import { toLoadLevel, useSessionEditorForm } from "./useSessionEditorForm";

export const EditSession: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const sessionId = id ? Number(id) : 0;
    const { showSuccess, showError, showWarning } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const { data: trainerProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });

    const trainerId = trainerProfile?.id ?? 0;

    // Cargar sesión
    const { 
        data: session, 
        isLoading: isLoadingSession, 
        isError: isErrorSession 
    } = useGetTrainingSessionQuery(sessionId, {
        skip: !sessionId || isNaN(sessionId),
    });

    useScrollDashboardWhenReady(!isLoadingSession && !!session);

    // Cargar plan y cliente
    const { data: plan } = useGetTrainingPlanQuery(
        session?.training_plan_id || 0, 
        { skip: !session?.training_plan_id }
    );
    const { data: client } = useGetClientQuery(session?.client_id ?? 0, {
        skip: !session?.client_id,
    });
    const { activeInjuries } = useClientInjuries({ clientId: session?.client_id ?? 0 });

    // Hook de mutación atómica para actualizar sesión completa
    const [updateTrainingSessionFull, { isLoading: isUpdatingSessionFull }] =
        useUpdateTrainingSessionFullMutation();

    // Estado de guardado local (cubre todo el proceso, no solo la mutación)
    const [isSaving, setIsSaving] = useState(false);

    const { form, fillForm, editForm, editLoad, isLoadTouched, setIsLoadTouched, markEdited, leaveGuard } =
        useSessionEditorForm({
            sessionName: "",
            sessionDate: toLocalISO(new Date()),
            sessionTime: "",
            sessionType: "training",
            plannedDuration: "",
            plannedVolume: "",
            plannedIntensity: "",
            notes: "",
        });
    const editor = useSessionConstructorEditor(markEdited);
    const { loadRows } = editor;

    const isStandaloneSession = !session?.training_plan_id;
    const [originalSessionDate, setOriginalSessionDate] = useState<string | null>(null);

    const dayPlan = useSessionDayPlan({
        clientId: session?.client_id ?? null,
        trainerId,
        sessionDate: form.sessionDate,
        planId: session?.training_plan_id ?? null,
        followsPlan: !isStandaloneSession,
        plannedVolume: toLoadLevel(form.plannedVolume),
        draftExercises: editor.draftExercises,
        intent: "edit_session",
        sessionId: sessionId > 0 ? sessionId : undefined,
        periodBlockId: session?.period_block_id,
    });

    // D-BLQ-3: foto fija; solo se rellena si no hay carga guardada o si cambia la fecha sin haberla tocado.
    const hasSavedLoad = session?.planned_volume != null || session?.planned_intensity != null;
    const shouldApplyDayLoad =
        (originalSessionDate != null && !hasSavedLoad && !isLoadTouched) ||
        shouldReapplyPlannedLoadPrefill(isLoadTouched, originalSessionDate, form.sessionDate);
    const { volume: dayVolume, intensity: dayIntensity, isLoading: isLoadingLoad } = dayPlan.load;
    useEffect(() => {
        if (!shouldApplyDayLoad || isLoadingLoad) return;
        fillForm({ plannedVolume: String(dayVolume), plannedIntensity: String(dayIntensity) });
    }, [shouldApplyDayLoad, isLoadingLoad, dayVolume, dayIntensity, fillForm]);

    /** Fuera del plan y sin carga guardada: sigue sin carga salvo que el entrenador la fije. */
    const savesPlannedLoad = !isStandaloneSession || isLoadTouched || hasSavedLoad;

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const nameTouchedRef = useRef(false);
    const sessionUsesAutoNameRef = useRef(false);

    const defaultSessionName = useDefaultSessionName({
        clientId: session?.client_id,
        trainerId,
        sessionDate: form.sessionDate,
        isStandalone: isStandaloneSession,
        enabled: !!session?.client_id && trainerId > 0,
    });

    useEffect(() => {
        if (!session || !originalSessionDate || form.sessionDate !== originalSessionDate) return;
        if (nameTouchedRef.current) return;
        sessionUsesAutoNameRef.current =
            normalizeSessionName(session.session_name || "") ===
            normalizeSessionName(defaultSessionName);
    }, [session, originalSessionDate, defaultSessionName, form.sessionDate]);

    useEffect(() => {
        if (!sessionUsesAutoNameRef.current || nameTouchedRef.current) return;
        fillForm({ sessionName: defaultSessionName });
    }, [defaultSessionName, fillForm]);

    const periodBlockMeta = useMemo(
        () => dayPlan.periodBlocks.find((block) => block.id === session?.period_block_id) ?? null,
        [dayPlan.periodBlocks, session?.period_block_id],
    );
    const { data: weeklyStructureForDrift } = useGetWeeklyStructureQuery(
        {
            planId: session?.training_plan_id ?? 0,
            blockId: session?.period_block_id ?? 0,
        },
        {
            skip: !session?.training_plan_id || !session?.period_block_id,
        },
    );
    const { data: clientProgramSessions = [] } = useGetClientTrainingSessionsQuery(
        { clientId: session?.client_id ?? 0, skip: 0, limit: 1000 },
        { skip: !session?.client_id },
    );

    const showStructureDriftBanner = useMemo(() => {
        if (!session?.id || !periodBlockMeta || !weeklyStructureForDrift?.weeks) {
            return false;
        }
        const driftIds = listStructureDriftPlannedSessionIds(
            clientProgramSessions.map((s) => ({
                id: s.id,
                session_date: s.session_date,
                status: s.status,
                period_block_id: s.period_block_id ?? null,
            })),
            {
                id: periodBlockMeta.id,
                start_date: periodBlockMeta.start_date,
                end_date: periodBlockMeta.end_date,
            },
            weeklyStructureForDrift.weeks,
            formatLocalDateOnly(new Date()),
        );
        return driftIds.includes(session.id);
    }, [
        session?.id,
        periodBlockMeta,
        weeklyStructureForDrift?.weeks,
        clientProgramSessions,
    ]);

    useSessionBlocksHydration(sessionId, loadRows);

    // Prellenar formulario cuando se carga la sesión
    useEffect(() => {
        if (session) {
            const sessionDateYmd = session.session_date
                ? session.session_date.split("T")[0]
                : toLocalISO(new Date());
            setOriginalSessionDate(sessionDateYmd);
            setIsLoadTouched(false);
            nameTouchedRef.current = false;
            sessionUsesAutoNameRef.current = false;
            fillForm({
                sessionName: session.session_name || "",
                sessionDate: sessionDateYmd,
                sessionType: session.session_type || "training",
                plannedDuration: session.planned_duration?.toString() || "",
                plannedIntensity: String(toLoadLevel(session.planned_intensity)),
                plannedVolume: String(toLoadLevel(session.planned_volume)),
                sessionTime: sessionTimeToPickerValue(session.session_time),
                notes: session.notes || "",
            });
        }
    }, [session, fillForm, setIsLoadTouched]);

    // Validar que haya sessionId
    useEffect(() => {
        if (!sessionId || isNaN(sessionId)) {
            showError("ID de sesión inválido");
            navigate("/dashboard");
        }
    }, [sessionId, navigate, showError]);

    // Manejar error al cargar sesión
    useEffect(() => {
        if (isErrorSession) {
            showError("Error al cargar la sesión");
            navigate("/dashboard");
        }
    }, [isErrorSession, navigate, showError]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});

        const errors: Record<string, string> = {};
        if (!form.sessionDate) {
            errors.sessionDate = "La fecha es obligatoria";
        }
        if (!form.sessionType) {
            errors.sessionType = "El tipo de sesión es obligatorio";
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        const madridTimeError = madridTrainerTimeError(
            form.sessionDate,
            form.sessionTime
        );
        if (madridTimeError) {
            showWarning(madridTimeError, 6000);
            return;
        }

        if (!session) {
            showError("No se pudo obtener la información de la sesión");
            return;
        }

        if (!editor.checkRows()) return;

        setIsSaving(true);
        try {
            const resolvedSessionName = form.sessionName.trim() || defaultSessionName;
            const sessionData: TrainingSessionUpdate = {
                session_name: resolvedSessionName,
                session_date: form.sessionDate,
                session_time: normalizeSessionTimeForApi(form.sessionTime),
                session_type: form.sessionType,
                planned_duration: form.plannedDuration ? Number(form.plannedDuration) : null,
                planned_intensity: savesPlannedLoad
                    ? toLoadLevel(form.plannedIntensity)
                    : null,
                planned_volume: savesPlannedLoad
                    ? toLoadLevel(form.plannedVolume)
                    : null,
                notes: form.notes.trim() || null,
            };

            const blocksPayload = mapConstructorRowsToFullUpdateBlocks(editor.rows);

            const updatedSession = await updateTrainingSessionFull({
                id: sessionId,
                body: {
                    session: sessionData,
                    blocks: blocksPayload,
                },
            }).unwrap();

            showSuccess("Sesión actualizada exitosamente. Redirigiendo...", 2000);

            leaveGuard.leaveWithoutAsking(() =>
                navigate(`/dashboard/session-programming/sessions/${sessionId}/review`, {
                    state: buildReviewNavigationState(location, updatedSession.coherence ?? null),
                }),
            );
        } catch (err) {
            console.error("Error actualizando sesión:", err);
            showError(getMutationErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    };

    const canReviewAlignment = !!(session?.training_plan_id && session?.session_date);

    const handleReviewAlignment = useCallback(() => {
        if (!sessionId || !canReviewAlignment) return;
        navigate(`/dashboard/session-programming/sessions/${sessionId}/review`, {
            state: buildReviewNavigationState(location),
        });
    }, [navigate, sessionId, canReviewAlignment, location]);

    if (isLoadingSession) {
        return (
            <div className={SESSION_PROGRAMMING_LOADING_ROW}>
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (!session) {
        return null;
    }

    return (
        <>
            <div className={SESSION_PROGRAMMING_PAGE}>
                <div className={SESSION_PROGRAMMING_GLOW} aria-hidden />
                <div className={SESSION_PROGRAMMING_STACK}>
                    <SessionEditorHeader
                        title={SESSION_EDITOR_COPY.edit}
                        client={client ?? null}
                        contextLine={buildEditorContextLine(
                            isStandaloneSession ? SESSION_EDITOR_COPY.outsidePlan : (plan?.name ?? null),
                            dayPlan.day,
                            form.sessionDate,
                        )}
                        onBack={() => navigate(-1)}
                    />

                    <form id="edit-session-form" onSubmit={handleSubmit} className={SESSION_PROGRAMMING_FORM_STACK}>
                        <SessionDataCard
                            form={form}
                            types={SESSION_TYPES}
                            errors={formErrors}
                            onChange={editForm}
                            onNameChange={(sessionName) => {
                                nameTouchedRef.current = true;
                                sessionUsesAutoNameRef.current = false;
                                editForm({ sessionName });
                            }}
                        />
                        {showStructureDriftBanner ? (
                            <Alert
                                variant="warning"
                                title={STRUCTURE_DRIFT_EDIT_BANNER_TITLE}
                                description={STRUCTURE_DRIFT_EDIT_BANNER_BODY}
                            />
                        ) : null}
                        {session.client_id ? (
                            <SessionDaySection
                                clientId={session.client_id}
                                form={form}
                                dayPlan={dayPlan}
                                followsPlan={!isStandaloneSession}
                                injuries={activeInjuries}
                                isLoadSaved={savesPlannedLoad}
                                isLoadTouched={isLoadTouched}
                                onLoadChange={editLoad}
                            />
                        ) : null}
                        <SessionConstructorSection
                            editor={editor}
                            blockQualitySlugs={dayPlan.blockQualitySlugs}
                            axialScore={dayPlan.volume.axialScore}
                            clientId={session.client_id ?? null}
                            activeInjuries={activeInjuries}
                        />
                        <SessionNotesSection
                            id="edit-session-notes"
                            value={form.notes}
                            onChange={(notes) => editForm({ notes })}
                        />
                    </form>
                </div>
            </div>

            <DashboardFixedFooter className={SESSION_PROGRAMMING_FOOTER_SHELL}>
                <div className={SESSION_PROGRAMMING_FOOTER_ROW}>
                    {canReviewAlignment ? (
                        <Button
                            type="button"
                            variant="outline-primary"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_SECONDARY}
                            onClick={handleReviewAlignment}
                        >
                            Revisar alineación
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                        </Button>
                    ) : (
                        <span className="hidden sm:block sm:flex-1" aria-hidden />
                    )}
                    <div className={SESSION_PROGRAMMING_FOOTER_ACTIONS}>
                        <Button
                            type="button"
                            variant="outline-destructive"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_CANCEL}
                            onClick={() => navigate(-1)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="edit-session-form"
                            variant="primary"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_PRIMARY}
                            disabled={isSaving || isUpdatingSessionFull}
                            isLoading={isSaving || isUpdatingSessionFull}
                        >
                            Actualizar sesión
                        </Button>
                    </div>
                </div>
            </DashboardFixedFooter>
            <DiscardUnsavedChangesModal
                isOpen={leaveGuard.isAsking}
                onConfirm={leaveGuard.discard}
                onCancel={leaveGuard.stay}
            />
        </>
    );
};
