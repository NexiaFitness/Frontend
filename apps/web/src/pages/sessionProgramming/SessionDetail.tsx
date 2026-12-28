/**
 * SessionDetail.tsx — Detalle de sesión con layout estilo dashboard.
 * Contexto: muestra estado, cliente, plan del día, lesiones y ejercicios.
 * Notas de mantenimiento: usa contratos de @nexia/shared sin lógica hardcodeada.
 * Pasa de 400 líneas porque junta ficha, plan del día, lo hecho y las acciones.
 * «Eliminar» solo sale si el servidor la va a aceptar: planificada y sin registro del atleta.
 * @author Frontend Team
 * @since v6.3.0
 */

import React, { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
    Calendar,
    ChevronRight,
    Clock,
    Copy,
    Dumbbell,
    Timer,
    Trash2,
} from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "@nexia/shared/store";
import { Button } from "@/components/ui/buttons";
import { LoadingSpinner, Alert } from "@/components/ui/feedback";
import { ResourceQueryState } from "@/components/ui/feedback/ResourceQueryState";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { TrainingSessionStatusBadge } from "@/components/sessions/TrainingSessionStatusBadge";
import { ClientAvatar } from "@/components/ui/avatar";
import { TrainingSessionDeleteConfirmModal } from "@/components/sessions/TrainingSessionDeleteConfirmModal";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { PLATFORM_DASHBOARD_FOOTER_ROW } from "@/components/ui/forms/platformFormPresentation";
import { DASHBOARD_FIXED_FOOTER_PADDING_CLASS } from "@/lib/dashboardScroll";
import {
    useGetTrainingSessionQuery,
    useGetSessionExecutionSummaryQuery,
    useDeleteTrainingSessionMutation,
} from "@nexia/shared/api/trainingSessionsApi";
import { displaySessionTitle, formatCalendarDateLong, labelSessionType, mergeSessionStructureWithExecutionSummary } from "@nexia/shared";
import { useGetTrainingPlanQuery } from "@nexia/shared/api/trainingPlansApi";
import { useGetClientQuery } from "@nexia/shared/api/clientsApi";
import { useSessionStructureView } from "@nexia/shared/hooks/sessionProgramming";
import { cn } from "@/lib/utils";
import {
    SessionAthleteFeedback,
    SessionBlockDetail,
    SessionContextStrip,
    SessionAlertsPanel,
    SessionExecutionSummary,
    SessionTimedAthleteResultsPanel,
} from "@/components/sessionProgramming/detail";
import {
    SESSION_DETAIL_BADGE_ROW,
    SESSION_DETAIL_BODY,
    SESSION_DETAIL_CLIENT,
    SESSION_DETAIL_MOBILE_BLOCK,
    SESSION_DETAIL_HEADER,
    SESSION_DETAIL_IDENTITY,
    SESSION_DETAIL_META,
    SESSION_DETAIL_META_ITEM,
    SESSION_DETAIL_PLAN,
    SESSION_DETAIL_PLAN_EMPHASIS,
    SESSION_DETAIL_TITLE,
    SESSION_DETAIL_TITLE_GROUP,
} from "@/components/sessionProgramming/detail/sessionDetailPresentation";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import {
    navigateAfterSessionDelete, navigateDashboardBack,
    readSafeReturnTo,
    returnToStateFromView,
} from "@/lib/sessionDetailNavigation";
import { useReplicateSessionFlow } from "@/components/sessions/useReplicateSessionFlow";
import { ReplicateSessionModal } from "@/components/sessions/ReplicateSessionModal";
import { ReplicateSessionConflictModal } from "@/components/sessions/ReplicateSessionConflictModal";
import { SessionPrescriptionEditAction } from "@/components/sessionProgramming/SessionPrescriptionEditAction";

const TYPE_BADGE_VARIANT: Record<string, BadgeVariant> = {
    strength: "subtle",
    cardio: "subtle-warning",
    technique: "subtle",
    assessment: "subtle-secondary",
};

const DEFAULT_BACK_TO_SESSIONS = "/dashboard/sessions";

export const SessionDetail: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const backTarget = readSafeReturnTo(location.state) ?? null;
    const goBack = useCallback(() => {
        navigateDashboardBack(navigate, location.state, DEFAULT_BACK_TO_SESSIONS);
    }, [navigate, location.state]);
    const { id } = useParams<{ id: string }>();
    const sessionId = id ? Number(id) : 0;
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteSession, { isLoading: isDeleting }] = useDeleteTrainingSessionMutation();

    const {
        data: session,
        isLoading,
        isFetching,
        isUninitialized,
        isError,
        error,
        refetch: refetchSession,
    } = useGetTrainingSessionQuery(sessionId, {
        skip: !sessionId || Number.isNaN(sessionId) || !isAuthenticated,
    });

    const sessionQueryPending =
        !session && (isLoading || isFetching || isUninitialized);

    const {
        view: sessionStructure,
        isLoading: isLoadingExercises,
        isError: isErrorExercises,
    } = useSessionStructureView(
        sessionId && !Number.isNaN(sessionId) && isAuthenticated ? sessionId : null
    );

    const { data: executionSummary } = useGetSessionExecutionSummaryQuery(sessionId, {
        skip: !sessionId || Number.isNaN(sessionId) || !isAuthenticated || !session?.client_id,
    });

    const sessionStructureForDisplay = useMemo(
        () => mergeSessionStructureWithExecutionSummary(sessionStructure, executionSummary),
        [sessionStructure, executionSummary]
    );

    const { data: plan } = useGetTrainingPlanQuery(session?.training_plan_id || 0, {
        skip: !session?.training_plan_id,
    });

    const { data: client } = useGetClientQuery(session?.client_id || 0, {
        skip: !session?.client_id,
    });

    const replicateFlow = useReplicateSessionFlow(
        session
            ? {
                  id: session.id,
                  session_date: session.session_date,
                  session_name: session.session_name,
                  training_plan_id: session.training_plan_id ?? null,
                  period_block_id: session.period_block_id ?? null,
              }
            : { id: 0, session_date: null, session_name: "", training_plan_id: null, period_block_id: null }
    );

    const handleConfirmDelete = async () => {
        if (!session) return;
        await deleteSession({
            id: session.id,
            trainingPlanId: session.training_plan_id ?? null,
            clientId: session.client_id ?? null,
            trainerId: session.trainer_id ?? null,
        }).unwrap();
    };

    if (!sessionId || Number.isNaN(sessionId)) {
        return (
            <div className="p-6">
                <Alert variant="error" title="ID de sesión inválido" />
            </div>
        );
    }

    if (sessionQueryPending) {
        return (
            <div
                className="flex items-center justify-center min-h-screen"
                role="status"
                aria-label="Cargando sesión"
            >
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    if (isError || !session) {
        return (
            <ResourceQueryState
                error={error ?? { status: 404 }}
                resource="session"
                onRetry={() => refetchSession()}
                fallbackPath={backTarget ?? "/dashboard/sessions"}
            />
        );
    }

    const sessionTypeKey = String(session.session_type || "").toLowerCase();
    const typeLabel = labelSessionType(session.session_type);
    const typeVariant: BadgeVariant = TYPE_BADGE_VARIANT[sessionTypeKey] ?? "subtle-secondary";
    const clientName = client ? `${client.nombre} ${client.apellidos}` : "Cliente";
    const sessionTitle = displaySessionTitle(session.session_name, session.session_date);

    const showExecutionSummary =
        session.status === "completed" ||
        session.status === "in_progress" ||
        executionSummary?.has_executions === true;
    const canDelete =
        session.status === "planned" && executionSummary != null && executionSummary.has_athlete_records !== true;

    const embeddedCoherence = session.coherence ?? null;
    const legacyInjuryNote = client?.lesiones_relevantes?.trim() || null;

    return (
        <div className={cn("space-y-6", DASHBOARD_FIXED_FOOTER_PADDING_CLASS)}>
            <div className={SESSION_DETAIL_MOBILE_BLOCK}>
            <div className={SESSION_DETAIL_HEADER}>
                <div className={SESSION_DETAIL_IDENTITY}>
                    <ClientAvatar
                        clientId={session.client_id ?? 0}
                        nombre={client?.nombre}
                        apellidos={client?.apellidos}
                        size="lg"
                    />
                    <div className={SESSION_DETAIL_BODY}>
                        <div className={SESSION_DETAIL_TITLE_GROUP}>
                            <h1 className={SESSION_DETAIL_TITLE}>{sessionTitle}</h1>
                            <div className={SESSION_DETAIL_BADGE_ROW}>
                                <TrainingSessionStatusBadge
                                    session={session}
                                    hasAthleteRecords={executionSummary?.has_athlete_records}
                                />
                                <Badge variant={typeVariant}>{typeLabel}</Badge>
                            </div>
                        </div>
                        <p className={SESSION_DETAIL_CLIENT}>{clientName}</p>
                        {session.training_plan_id && plan?.name ? (
                            <p className={SESSION_DETAIL_PLAN}>
                                Plan:{" "}
                                <span className={SESSION_DETAIL_PLAN_EMPHASIS}>{plan.name}</span>
                            </p>
                        ) : null}
                        <div className={SESSION_DETAIL_META}>
                            <span className={SESSION_DETAIL_META_ITEM}>
                                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {formatCalendarDateLong(session.session_date)}
                                {session.performed_on &&
                                session.performed_on !== session.session_date
                                    ? ` · Hecha el ${formatCalendarDateLong(session.performed_on)}`
                                    : ""}
                            </span>
                            <span className={SESSION_DETAIL_META_ITEM}>
                                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {session.session_time ? session.session_time.slice(0, 5) : "—"}
                            </span>
                            <span className={SESSION_DETAIL_META_ITEM}>
                                <Timer className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {session.planned_duration ?? 0} min
                            </span>
                        </div>
                    </div>
                </div>
                <PlatformHeaderBackButton onClick={goBack} />
            </div>
            </div>

            <SessionContextStrip
                sessionId={session.id}
                clientId={session.client_id}
                trainerId={session.trainer_id}
                trainingPlanId={session.training_plan_id ?? null}
                periodBlockId={session.period_block_id ?? null}
                sessionDate={session.session_date ?? null}
                embeddedCoherence={embeddedCoherence}
            />

            <SessionAlertsPanel
                sessionId={session.id}
                clientId={session.client_id}
                trainingPlanId={session.training_plan_id ?? null}
                periodBlockId={session.period_block_id ?? null}
                embeddedCoherence={embeddedCoherence}
                legacyInjuryNote={legacyInjuryNote}
            />

            {session.client_id ? (
                <SessionTimedAthleteResultsPanel
                    clientId={session.client_id}
                    sessionId={session.id}
                />
            ) : null}

            <SessionAthleteFeedback sessionId={session.id} />

            {showExecutionSummary && session.client_id ? (
                <SessionExecutionSummary
                    sessionId={session.id}
                    clientId={session.client_id}
                    enabled={showExecutionSummary}
                />
            ) : null}

            <div>
                <div className="flex items-center gap-2 mb-4">
                    <div className="rounded-lg bg-surface-2 p-2 text-primary">
                        <Dumbbell className="h-4 w-4" aria-hidden />
                    </div>
                    <h2 className="text-lg font-semibold">
                        {showExecutionSummary ? "Prescripción" : "Ejercicios"}
                    </h2>
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {sessionStructureForDisplay.totalExercises}
                    </span>
                    {sessionStructureForDisplay.totalSets > 0 && (
                        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                            {sessionStructureForDisplay.totalSets} series
                        </span>
                    )}
                </div>
                {isLoadingExercises ? (
                    <div className="flex items-center justify-center py-8">
                        <LoadingSpinner size="md" />
                    </div>
                ) : isErrorExercises ? (
                    <Alert variant="error" title="No se pudieron cargar los ejercicios" />
                ) : sessionStructureForDisplay.blocks.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border/60 bg-surface/40 px-4 py-10 text-center text-sm text-muted-foreground">
                        Esta sesión todavía no tiene ejercicios asignados.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sessionStructureForDisplay.blocks.map((block) => (
                            <SessionBlockDetail key={block.blockId} block={block} />
                        ))}
                    </div>
                )}
            </div>

            <ReplicateSessionModal
                isOpen={replicateFlow.isOpen}
                onClose={() => replicateFlow.setIsOpen(false)}
                weeks={replicateFlow.weeks}
                selectedWeeks={replicateFlow.selectedWeeks}
                onToggleWeek={replicateFlow.toggleWeek}
                onReplicate={replicateFlow.handleReplicate}
                isLoading={replicateFlow.isReplicating}
                sessionName={sessionTitle}
                hasBlock={replicateFlow.hasBlock}
                isBlockLoading={replicateFlow.isBlockLoading}
                occupancyCount={replicateFlow.occupancyCount}
            />
            <ReplicateSessionConflictModal
                isOpen={replicateFlow.isConflictOpen}
                onClose={replicateFlow.handleCancelConflict}
                onConfirmReplace={replicateFlow.handleConfirmReplace}
                outcome={replicateFlow.conflictOutcome}
                isLoading={replicateFlow.isReplicating}
            />

            <DashboardFixedFooter>
                <div className={PLATFORM_DASHBOARD_FOOTER_ROW}>
                    <SessionPrescriptionEditAction
                        sessionId={session.id}
                        session={session}
                        returnState={returnToStateFromView(location)}
                    />
                    {session.period_block_id ? (
                        <Button
                            variant="ghost-primary"
                            size="sm"
                            onClick={() =>
                                navigate(
                                    `/dashboard/session-programming/sessions/${session.id}/review`,
                                    { state: returnToStateFromView(location) },
                                )
                            }
                        >
                            <ChevronRight className="size-3.5 shrink-0" aria-hidden />
                            Revisión
                        </Button>
                    ) : null}
                    {session.period_block_id ? (
                        <Button
                            variant="ghost-primary"
                            size="sm"
                            onClick={replicateFlow.openModal}
                        >
                            <Copy className="size-3.5 shrink-0" aria-hidden />
                            Replicar
                        </Button>
                    ) : null}
                    {canDelete ? (
                        <Button
                            variant="outline-destructive"
                            size="sm"
                            onClick={() => setShowDeleteModal(true)}
                        >
                            <Trash2 className="size-3.5 shrink-0" aria-hidden />
                            Eliminar
                        </Button>
                    ) : null}
                </div>
            </DashboardFixedFooter>

            <TrainingSessionDeleteConfirmModal
                isOpen={showDeleteModal}
                sessionName={sessionTitle}
                isDeleting={isDeleting}
                onClose={() => setShowDeleteModal(false)}
                onConfirmDelete={handleConfirmDelete}
                onDeleted={() => navigateAfterSessionDelete(navigate, location.state, session.id, { clientId: session.client_id })}
            />
        </div>
    );
};

