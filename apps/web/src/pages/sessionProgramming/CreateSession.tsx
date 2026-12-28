/**
 * CreateSession.tsx — Página para crear una sesión a mano.
 *
 * Contexto:
 * - Entradas: ?clientId=X, ?planId=X (desde el bloque o el plan), ?date, ?sessionKind y sin nada
 *   (desde Sesiones: primero se elige al cliente). Embebida en la ficha: clientIdProp + backPath.
 * - La parte alta, el constructor y las notas son las mismas piezas que en EditSession.
 * Notas de mantenimiento: entre 400 y 600 líneas porque reúne las entradas y el guardado de la
 * sesión nueva. El plan del día vive en useSessionDayPlan; el formulario, en useSessionEditorForm;
 * el constructor, en useSessionConstructorEditor. No devolver esa lógica aquí.
 *
 * @author Frontend Team
 * @since v5.3.0
 * @updated 10.4.0 — «Qué toca» y piezas comunes con EditSession
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
    defaultSessionCreateKind,
    getClientSessionsOnDate,
    parseSessionCreateKindParam,
    PROGRAM_PLAN_NO_ACTIVE_FOR_DATE_COPY,
    PROGRAM_PLAN_NOT_ACTIVE_COPY,
    resolveCreateSessionClientContext,
    resolveProgramPlanActivationForDate,
    resolveSessionCreateKindUi,
    useDefaultSessionName,
} from "@nexia/shared";
import { useGetClientQuery, useGetClientTrainingSessionsQuery } from "@nexia/shared/api/clientsApi";
import {
    useCreateSessionBlockExerciseMutation,
    useCreateSessionBlockMutation,
    useCreateSessionTemplateMutation,
} from "@nexia/shared/api/sessionProgrammingApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import { useGetActivePlanByClientQuery, useGetTrainingPlanQuery } from "@nexia/shared/api/trainingPlansApi";
import { trainingSessionsApi, useCreateTrainingSessionMutation } from "@nexia/shared/api/trainingSessionsApi";
import { useClientInjuries } from "@nexia/shared/hooks/injuries/useClientInjuries";
import { useAppointmentClient } from "@nexia/shared/hooks/scheduling/useAppointmentClient";
import type { AppDispatch, RootState } from "@nexia/shared/store";
import type { CreateSessionFormErrors } from "@nexia/shared/types/sessionProgramming";
import type { SessionCoherence, TrainingSessionCreate } from "@nexia/shared/types/trainingSessions";
import { madridTrainerTimeError, normalizeSessionTimeForApi } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { getMutationErrorMessage } from "@nexia/shared/utils/errorMessage";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import {
    emptySessionCreatedToast,
    sessionCreatedWithContentToast,
} from "@/components/sessionProgramming/constructor";
import { SessionClientPicker } from "@/components/sessionProgramming/editor/SessionClientPicker";
import { SessionConstructorSection } from "@/components/sessionProgramming/editor/SessionConstructorSection";
import { SessionDataCard } from "@/components/sessionProgramming/editor/SessionDataCard";
import { SessionEditorHeader } from "@/components/sessionProgramming/editor/SessionEditorHeader";
import {
    buildEditorContextLine,
    SESSION_EDITOR_COPY,
    standaloneContextLine,
} from "@/components/sessionProgramming/editor/sessionEditorPresentation";
import { SessionNotesSection } from "@/components/sessionProgramming/editor/SessionNotesSection";
import { SaveAsTemplateModal } from "@/components/sessionProgramming/SaveAsTemplateModal";
import { SessionCreateKindField } from "@/components/sessionProgramming/SessionCreateKindField";
import type { SessionCreateKind } from "@/components/sessionProgramming/SessionCreateKindSelector";
import { SessionDayCoexistenceNotice } from "@/components/sessionProgramming/SessionDayCoexistenceNotice";
import {
    SESSION_PROGRAMMING_COPY,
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
import { ResourceQueryState } from "@/components/ui/feedback/ResourceQueryState";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, useToast } from "@/components/ui/feedback";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { useScrollDashboardWhenReady } from "@/hooks/useScrollDashboardWhenReady";
import { buildReviewNavigationState, clientSessionsTabPath, navigateDashboardBack } from "@/lib/sessionDetailNavigation";
import { buildTemplatePayloadFromConstructorRows } from "./buildTemplatePayload";
import { persistTrainingSessionConstructorContent } from "./persistCreateSessionContent";
import { SessionDaySection } from "./SessionDaySection";
import { SESSION_TYPES } from "./sessionFormConstants";
import { useSessionConstructorEditor } from "./useSessionConstructorEditor";
import { useSessionDayPlan } from "./useSessionDayPlan";
import { toLoadLevel, useSessionEditorForm } from "./useSessionEditorForm";

/** Duración habitual del cliente → minutos. */
const PROFILE_DURATION_MIN: Record<string, string> = {
    short_lt_1h: "45",
    medium_1h_to_1h30: "60",
    long_gt_1h30: "90",
};

export interface CreateSessionProps {
    /** Cuando se usa desde clients/:id/sessions/new; prioridad sobre query. */
    clientIdProp?: number;
    /** Ruta a la que navegar tras crear sesión (p. ej. /dashboard/clients/123?tab=sessions). */
    returnToPath?: string;
    /** Ruta del botón "Volver" (p. ej. /dashboard/clients/123). */
    backPath?: string;
}

export const CreateSession: React.FC<CreateSessionProps> = ({ clientIdProp, backPath }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const { user } = useSelector((state: RootState) => state.auth);
    const { showSuccess, showError, showWarning } = useToast();

    const sessionKindFromQuery = parseSessionCreateKindParam(searchParams.get("sessionKind"));
    const clientIdFromQuery = searchParams.get("clientId");
    const planIdFromQuery = searchParams.get("planId");
    const linkedClientId = clientIdProp ?? (clientIdFromQuery ? Number(clientIdFromQuery) : null);
    const planId = planIdFromQuery ? Number(planIdFromQuery) : null;
    const choosesClient = !linkedClientId && !planId;

    const { data: trainerProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });
    const trainerId = trainerProfile?.id ?? 0;

    const clientChoice = useAppointmentClient(choosesClient ? trainerId : 0, null);
    const {
        data: plan,
        isLoading: isLoadingPlan,
        isError: isPlanError,
    } = useGetTrainingPlanQuery(planId || 0, { skip: !planId });

    const clientPlanContext = useMemo(
        () =>
            resolveCreateSessionClientContext({
                queryClientId: linkedClientId ?? clientChoice.client?.id ?? null,
                planId,
                planClientId: plan?.client_id,
                isPlanLoading: !!planId && isLoadingPlan,
            }),
        [linkedClientId, clientChoice.client?.id, planId, plan?.client_id, isLoadingPlan],
    );
    const clientPlanMismatch = clientPlanContext.status === "mismatch";
    const effectiveClientId =
        clientPlanContext.status === "ready" ? clientPlanContext.effectiveClientId || null : null;

    const {
        currentData: client,
        isLoading: isLoadingClient,
        error: clientError,
        refetch: refetchClient,
    } = useGetClientQuery(effectiveClientId ?? 0, { skip: !effectiveClientId });
    const { activeInjuries } = useClientInjuries({ clientId: effectiveClientId ?? 0 });

    const { form, fillForm, editForm, editLoad, applyBlockLoad, isLoadTouched, setIsLoadTouched, markEdited, leaveGuard } =
        useSessionEditorForm({
            sessionName: "",
            sessionDate: searchParams.get("date") || toLocalISO(new Date()),
            sessionTime: "",
            sessionType: "strength",
            plannedDuration: "60",
            plannedVolume: "5",
            plannedIntensity: "5",
            notes: "",
        });
    const editor = useSessionConstructorEditor(markEdited);
    const [formErrors, setFormErrors] = useState<CreateSessionFormErrors>({});

    /* Plan del cliente ese día. `undefined` mientras no se sabe; `null` si no hay. */
    const { currentData: planOfDay, isFetching: isFetchingPlanOfDay } = useGetActivePlanByClientQuery(
        { clientId: effectiveClientId ?? 0, sessionDate: form.sessionDate },
        { skip: !effectiveClientId },
    );
    const isCheckingPlan = !!effectiveClientId && isFetchingPlanOfDay && planOfDay === undefined;
    const activePlanCoversDate = !!planOfDay?.id;

    /* Dentro o fuera del plan: lo dice el enlace o, si no, si hay plan ese día para ese cliente. */
    const [sessionKind, setSessionKind] = useState<SessionCreateKind>(sessionKindFromQuery ?? "program");
    const isStandalone = sessionKind === "standalone";
    const sessionKindInitRef = useRef(false);

    useEffect(() => {
        sessionKindInitRef.current = false;
    }, [effectiveClientId]);

    useEffect(() => {
        if (sessionKindInitRef.current) return;
        if (sessionKindFromQuery || planId) {
            sessionKindInitRef.current = true;
            setSessionKind(sessionKindFromQuery ?? "program");
            return;
        }
        if (!effectiveClientId || isCheckingPlan) return;
        setSessionKind(
            defaultSessionCreateKind({ planIdFromUrl: null, hasActivePlanForDate: activePlanCoversDate }),
        );
        sessionKindInitRef.current = true;
    }, [sessionKindFromQuery, planId, effectiveClientId, isCheckingPlan, activePlanCoversDate]);

    const sessionPlanId = isStandalone ? null : (planId ?? planOfDay?.id ?? null);
    const planActivation = resolveProgramPlanActivationForDate({
        isLoading: !isStandalone && isCheckingPlan,
        requestedPlanId: sessionPlanId,
        activePlanId: planOfDay?.id,
    });
    const planBlockMessage =
        isStandalone || !effectiveClientId
            ? null
            : planActivation === "plan_not_active"
              ? PROGRAM_PLAN_NOT_ACTIVE_COPY
              : planActivation === "no_active_plan"
                ? PROGRAM_PLAN_NO_ACTIVE_FOR_DATE_COPY
                : null;
    const dayPlan = useSessionDayPlan({
        clientId: effectiveClientId,
        trainerId,
        sessionDate: form.sessionDate,
        planId: sessionPlanId,
        followsPlan: !isStandalone,
        plannedVolume: toLoadLevel(form.plannedVolume),
        plannedIntensity: toLoadLevel(form.plannedIntensity),
        loadTouched: isLoadTouched,
        draftExercises: editor.draftExercises,
        intent: "create_session",
    });
    /* Rellenos automáticos: carga, duración y nombre. */
    const { volume: dayVolume, intensity: dayIntensity, isLoading: isLoadingLoad } = dayPlan.load;
    useEffect(() => {
        setIsLoadTouched(false);
    }, [effectiveClientId, setIsLoadTouched]);
    useEffect(() => {
        if (isLoadTouched || isLoadingLoad) return;
        fillForm({ plannedVolume: String(dayVolume), plannedIntensity: String(dayIntensity) });
    }, [isLoadTouched, isLoadingLoad, dayVolume, dayIntensity, fillForm]);

    const profileDuration = (client as { session_duration?: string | null } | undefined)?.session_duration;
    useEffect(() => {
        if (profileDuration) fillForm({ plannedDuration: PROFILE_DURATION_MIN[profileDuration] ?? "60" });
    }, [effectiveClientId, profileDuration, fillForm]);

    const nameTouchedRef = useRef(false);
    const defaultSessionName = useDefaultSessionName({
        clientId: effectiveClientId,
        trainerId,
        sessionDate: form.sessionDate,
        isStandalone,
        enabled: !!effectiveClientId,
    });
    useEffect(() => {
        nameTouchedRef.current = false;
    }, [effectiveClientId]);
    useEffect(() => {
        if (!nameTouchedRef.current) fillForm({ sessionName: defaultSessionName });
    }, [effectiveClientId, defaultSessionName, fillForm]);

    const { currentData: clientSessions } = useGetClientTrainingSessionsQuery(
        { clientId: effectiveClientId ?? 0, skip: 0, limit: 1000 },
        { skip: !effectiveClientId },
    );
    const sessionsOnDate = useMemo(
        () => getClientSessionsOnDate(effectiveClientId ? (clientSessions ?? []) : [], [], form.sessionDate),
        [effectiveClientId, clientSessions, form.sessionDate],
    );
    const kindUi = resolveSessionCreateKindUi({
        sessionKind,
        planIdFromUrl: planId,
        activePlanCoversDate,
        programPlanActivationOk: planActivation === "ok" || planActivation === "loading",
        inProgramPhaseWithPlannedValues: dayPlan.day != null,
        existingSessionsOnDayCount: sessionsOnDate.length,
    });
    /* Fuera del plan con plan ese día: lo dice «Qué toca», con «Pasar al plan». */
    const showsKindSelector = kindUi.variant === "segmented" && !isCheckingPlan && !dayPlan.isLoading;

    /** Fuera del plan, volumen e intensidad solo se guardan si el entrenador los fija. */
    const savesPlannedLoad = !isStandalone || isLoadTouched;

    /* Solo la primera carga ocupa la pantalla; cambiar de fecha o de cliente no la quita. */
    const [hasEntered, setHasEntered] = useState(choosesClient);
    const isEntryReady =
        clientPlanMismatch || (clientPlanContext.status === "ready" && !isLoadingClient && !isCheckingPlan);
    useEffect(() => {
        if (isEntryReady) setHasEntered(true);
    }, [isEntryReady]);
    useScrollDashboardWhenReady(hasEntered);

    const [createTrainingSession] = useCreateTrainingSessionMutation();
    const [createSessionBlock] = useCreateSessionBlockMutation();
    const [createSessionBlockExercise] = useCreateSessionBlockExerciseMutation();
    const [createSessionTemplate, { isLoading: isSavingTemplate }] = useCreateSessionTemplateMutation();
    const [isPersisting, setIsPersisting] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);

    /** Guardar como plantilla — modal con nombre obligatorio (B15). La sesión sigue en pantalla. */
    const handleSaveAsTemplate = async (payload: { templateName: string; description: string }) => {
        if (!editor.checkRows()) return;
        try {
            await createSessionTemplate(
                buildTemplatePayloadFromConstructorRows({
                    constructorRows: editor.rows,
                    sessionName: payload.templateName,
                    sessionType: form.sessionType,
                    plannedDuration: form.plannedDuration,
                    notes: payload.description || form.notes,
                }),
            ).unwrap();
            showSuccess(SESSION_PROGRAMMING_COPY.templateSaved, 4000);
            setShowTemplateModal(false);
        } catch {
            showError("Error al guardar la plantilla. Inténtalo de nuevo.");
        }
    };

    /** Comprueba todo lo que impide guardar; avisa del primer motivo. */
    const canSubmit = (): boolean => {
        setFormErrors({});
        if (clientPlanMismatch) {
            showError(SESSION_EDITOR_COPY.clientPlanMismatch, 6000);
            return false;
        }
        if (!trainerId || !effectiveClientId) {
            showWarning("Selecciona un cliente para continuar con la creación de la sesión", 5000);
            return false;
        }
        if (planBlockMessage) {
            showError(planBlockMessage, 6000);
            return false;
        }
        const errors: CreateSessionFormErrors = {};
        if (!form.sessionDate) errors.sessionDate = "La fecha es obligatoria";
        if (!form.sessionType) errors.sessionType = "El tipo de sesión es obligatorio";
        if (!isStandalone && !sessionPlanId) {
            errors.trainingPlanId = "Debes seleccionar un plan de entrenamiento para esta sesión";
        }
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            showWarning("Completa todos los campos obligatorios antes de crear la sesión", 5000);
            return false;
        }
        const timeError = madridTrainerTimeError(form.sessionDate, form.sessionTime);
        if (timeError) {
            showWarning(timeError, 6000);
            return false;
        }
        return editor.checkRows();
    };

    const readCoherence = async (
        sessionId: number,
        fallback: SessionCoherence | null,
    ): Promise<SessionCoherence | null | undefined> => {
        if (isStandalone || editor.rows.length === 0) return fallback;
        try {
            return await dispatch(trainingSessionsApi.endpoints.getSessionCoherence.initiate(sessionId)).unwrap();
        } catch {
            return fallback;
        }
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (isPersisting || !canSubmit() || !effectiveClientId) return;
        setIsPersisting(true);
        try {
            const sessionData: TrainingSessionCreate = {
                training_plan_id: sessionPlanId,
                client_id: effectiveClientId,
                trainer_id: trainerId,
                session_name: form.sessionName.trim() || defaultSessionName,
                session_date: form.sessionDate,
                session_time: normalizeSessionTimeForApi(form.sessionTime),
                session_type: form.sessionType,
                planned_duration: form.plannedDuration ? Number(form.plannedDuration) : null,
                planned_intensity: savesPlannedLoad ? Number(form.plannedIntensity) : null,
                planned_volume: savesPlannedLoad ? Number(form.plannedVolume) : null,
                notes: form.notes.trim() || null,
                status: "planned",
            };
            const created = await createTrainingSession(sessionData).unwrap();

            if (editor.rows.length > 0) {
                const result = await persistTrainingSessionConstructorContent({
                    sessionId: created.id,
                    constructorRows: editor.rows,
                    createSessionBlock,
                    createSessionBlockExercise,
                });
                if (!result.ok) {
                    showError(`${result.message} Completa la sesión en edición (no se creará otra).`, 6000);
                    leaveGuard.leaveWithoutAsking(() =>
                        navigate(`/dashboard/session-programming/edit-session/${created.id}`),
                    );
                    return;
                }
                showSuccess(sessionCreatedWithContentToast(result.blocksSaved, result.exercisesProgrammed), 2000);
            } else {
                showSuccess(emptySessionCreatedToast(isStandalone), 2000);
            }

            const coherence = await readCoherence(created.id, created.coherence ?? null);
            leaveGuard.leaveWithoutAsking(() =>
                navigate(`/dashboard/session-programming/sessions/${created.id}/review`, {
                    state: buildReviewNavigationState(location, coherence),
                }),
            );
        } catch (err) {
            console.error("Error creando sesión:", err);
            showError(getMutationErrorMessage(err));
        } finally {
            setIsPersisting(false);
        }
    };

    const handleGoBack = () => {
        const section = clientSessionsTabPath(effectiveClientId) ?? "/dashboard/sessions";
        if (backPath) navigate(backPath);
        else navigateDashboardBack(navigate, location.state, section);
    };

    if (isPlanError) {
        return (
            <div className={SESSION_PROGRAMMING_STACK}>
                <SessionEditorHeader title={SESSION_EDITOR_COPY.create} client={null} contextLine="" onBack={handleGoBack} />
                <Alert variant="error" title={SESSION_EDITOR_COPY.planError} />
            </div>
        );
    }

    // Sin permiso o sin cliente: no se deja montar una sesión que no se podrá guardar.
    if (effectiveClientId && clientError && !client) {
        return (
            <ResourceQueryState
                error={clientError}
                resource="client"
                onRetry={() => void refetchClient()}
                fallbackPath="/dashboard/sessions"
            />
        );
    }

    if (!hasEntered) {
        return (
            <div className={SESSION_PROGRAMMING_LOADING_ROW}>
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    const planName = isStandalone
        ? standaloneContextLine(dayPlan.activePlanName)
        : planId
          ? (plan?.name ?? null)
          : (planOfDay?.display_name || planOfDay?.name || null);

    return (
        <>
            <div className={SESSION_PROGRAMMING_PAGE}>
                <div className={SESSION_PROGRAMMING_GLOW} aria-hidden />
                <div className={SESSION_PROGRAMMING_STACK}>
                    <SessionEditorHeader
                        title={SESSION_EDITOR_COPY.create}
                        client={client ?? null}
                        contextLine={client ? buildEditorContextLine(planName, dayPlan.day, form.sessionDate) : ""}
                        onBack={handleGoBack}
                        action={
                            choosesClient && client ? (
                                <SessionClientPicker choice={clientChoice} variant="inline" />
                            ) : null
                        }
                    />

                    {clientPlanMismatch ? (
                        <Alert variant="error">
                            {SESSION_EDITOR_COPY.clientPlanMismatch}
                        </Alert>
                    ) : null}

                    {choosesClient && !effectiveClientId ? (
                        <SessionClientPicker choice={clientChoice} variant="card" />
                    ) : null}

                    <form id="create-session-form" onSubmit={handleSubmit} className={SESSION_PROGRAMMING_FORM_STACK}>
                        <SessionDataCard
                            form={form}
                            types={SESSION_TYPES}
                            errors={formErrors}
                            onChange={editForm}
                            onNameChange={(sessionName) => {
                                nameTouchedRef.current = true;
                                editForm({ sessionName });
                            }}
                        />
                        {effectiveClientId ? (
                            <>
                                {showsKindSelector ? (
                                    <SessionCreateKindField
                                        ui={kindUi}
                                        value={sessionKind}
                                        onChange={setSessionKind}
                                    />
                                ) : null}
                                {planBlockMessage ? <Alert variant="warning">{planBlockMessage}</Alert> : null}
                                <SessionDayCoexistenceNotice
                                    sessions={sessionsOnDate}
                                    sessionDate={form.sessionDate}
                                    creatingKind={sessionKind}
                                    activePlanCoversDate={activePlanCoversDate}
                                    onChooseStandalone={() => setSessionKind("standalone")}
                                />
                                <SessionDaySection
                                    clientId={effectiveClientId}
                                    form={form}
                                    dayPlan={dayPlan}
                                    followsPlan={!isStandalone}
                                    injuries={activeInjuries}
                                    isLoadSaved={savesPlannedLoad}
                                    isLoadTouched={isLoadTouched}
                                    onLoadChange={editLoad}
                                    onUseBlockLoad={applyBlockLoad}
                                    hidePhaseAlert={planBlockMessage != null}
                                    onMoveToPlan={() => setSessionKind("program")}
                                />
                            </>
                        ) : null}
                        <SessionConstructorSection
                            editor={editor}
                            blockQualitySlugs={dayPlan.blockQualitySlugs}
                            axialScore={dayPlan.volume.axialScore}
                            clientId={effectiveClientId}
                            activeInjuries={activeInjuries}
                        />
                        <SessionNotesSection
                            id="create-session-notes"
                            value={form.notes}
                            onChange={(notes) => editForm({ notes })}
                        />
                    </form>
                </div>
            </div>

            <DashboardFixedFooter className={SESSION_PROGRAMMING_FOOTER_SHELL}>
                <div className={SESSION_PROGRAMMING_FOOTER_ROW}>
                    <Button
                        type="button"
                        variant="outline-primary"
                        size="sm"
                        className={SESSION_PROGRAMMING_FOOTER_SECONDARY}
                        onClick={() => setShowTemplateModal(true)}
                        disabled={isSavingTemplate}
                    >
                        Guardar como plantilla
                    </Button>
                    <div className={SESSION_PROGRAMMING_FOOTER_ACTIONS}>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_CANCEL}
                            onClick={handleGoBack}
                            disabled={isPersisting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            form="create-session-form"
                            variant="primary"
                            size="sm"
                            className={SESSION_PROGRAMMING_FOOTER_PRIMARY}
                            disabled={isPersisting || clientPlanMismatch || planBlockMessage != null}
                            isLoading={isPersisting}
                            aria-busy={isPersisting}
                        >
                            {isPersisting
                                ? SESSION_PROGRAMMING_COPY.createSubmitLoading
                                : SESSION_PROGRAMMING_COPY.createSubmitLabel}
                        </Button>
                    </div>
                </div>
            </DashboardFixedFooter>

            <SaveAsTemplateModal
                isOpen={showTemplateModal}
                onClose={() => setShowTemplateModal(false)}
                onConfirm={handleSaveAsTemplate}
                isLoading={isSavingTemplate}
            />
            <DiscardUnsavedChangesModal
                isOpen={leaveGuard.isAsking}
                onConfirm={leaveGuard.discard}
                onCancel={leaveGuard.stay}
            />
        </>
    );
};
