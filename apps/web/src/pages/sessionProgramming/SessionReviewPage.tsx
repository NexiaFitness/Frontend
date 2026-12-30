/**
 * SessionReviewPage.tsx — Revisión post-creación/edición de sesión
 *
 * Enfoque UX: lo previsto y lo hecho, lo que hay que revisar y los músculos.
 * Los ejercicios se consultan en el detalle de sesión (footer).
 * Pasa de 400 líneas porque junta ficha, tabla, revisión, réplica y borrado.
 *
 * @author Frontend Team
 * @since v6.5.0
 * @updated 2026-12-28 — una tabla, qué revisar y músculos; Hecho espera al resumen de ejecución
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@nexia/shared/store";
import { trainingSessionsApi } from "@nexia/shared/api/trainingSessionsApi";
import {
    Copy,
    Eye,
    Trash2,
} from "lucide-react";

import {
    useGetTrainingSessionQuery,
    useGetSessionCoherenceQuery,
    useGetSessionExecutionSummaryQuery,
    useDeleteTrainingSessionMutation,
    useGetTrainingSessionsQuery,
} from "@nexia/shared/api/trainingSessionsApi";
import { useGetPhysicalQualitiesQuery } from "@nexia/shared/api/catalogsApi";
import { useGetPeriodBlocksQuery } from "@nexia/shared/api/periodBlocksApi";
import { useGetWeeklyStructureQuery } from "@nexia/shared/api/weeklyStructureApi";
import {
    hasConfiguredTrainingDays,
    resolveNextSessionScheduleDate,
    resolveSessionOutcome,
} from "@nexia/shared";
import { useValidateSessionMutation } from "@nexia/shared/api/sessionValidationApi";

import { Button } from "@/components/ui/buttons";
import { LoadingSpinner, Alert, useToast } from "@/components/ui/feedback";
import { TrainingSessionDeleteConfirmModal } from "@/components/sessions/TrainingSessionDeleteConfirmModal";
import { SessionReviewAlignment } from "@/components/sessionProgramming/SessionReviewAlignment";
import { SessionReviewPlanTable } from "@/components/sessionProgramming/SessionReviewPlanTable";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { ReplicateSessionModal } from "@/components/sessions/ReplicateSessionModal";
import { ReplicateSessionConflictModal } from "@/components/sessions/ReplicateSessionConflictModal";
import { useReplicateSessionFlow } from "@/components/sessions/useReplicateSessionFlow";
import {
    navigateAfterSessionDelete,
    navigateDashboardBack,
    readReviewBackTarget,
    readReviewCoherenceFromState,
    returnToStateFromView,
} from "@/lib/sessionDetailNavigation";
import { SessionPrescriptionEditAction } from "@/components/sessionProgramming/SessionPrescriptionEditAction";
import {
    SESSION_REVIEW_FOOTER_MGMT,
    SESSION_REVIEW_FOOTER_ROW,
    SESSION_REVIEW_FOOTER_SHELL,
    SESSION_REVIEW_FOOTER_VIEW_ACTION,
    SESSION_REVIEW_GLOW,
    SESSION_REVIEW_PAGE,
    SESSION_REVIEW_STACK,
} from "@/components/sessionProgramming/sessionReviewPresentation";
import { SessionReviewHeader } from "@/components/sessionProgramming/SessionReviewHeader";

export const SessionReviewPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch<AppDispatch>();
    const { showError } = useToast();
    const sessionId = id ? Number(id) : 0;
    const seededCoherence = useMemo(
        () => readReviewCoherenceFromState(location.state),
        [location.state],
    );
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteSession, { isLoading: isDeleting }] = useDeleteTrainingSessionMutation();

    const {
        data: session,
        isLoading: isLoadingSession,
        isError: isErrorSession,
    } = useGetTrainingSessionQuery(sessionId, {
        skip: !sessionId || isNaN(sessionId),
    });

    useEffect(() => {
        if (seededCoherence && sessionId > 0) {
            dispatch(
                trainingSessionsApi.util.upsertQueryData(
                    "getSessionCoherence",
                    sessionId,
                    seededCoherence,
                ),
            );
        }
    }, [dispatch, seededCoherence, sessionId]);

    const { data: coherence } = useGetSessionCoherenceQuery(sessionId, {
        skip: !sessionId || isNaN(sessionId),
    });

    const effectiveCoherence = coherence ?? seededCoherence;

    const { data: physicalQualities } = useGetPhysicalQualitiesQuery();

    const planId = session?.training_plan_id ?? null;
    const { data: periodBlocks } = useGetPeriodBlocksQuery(planId!, {
        skip: !planId,
    });

    const resolvedBlockId = useMemo(() => {
        if (!session) return null;
        if (session.period_block_id) return session.period_block_id;
        if (!session.session_date || !periodBlocks) return null;
        const block = periodBlocks.find(
            (b) => session.session_date! >= b.start_date && session.session_date! <= b.end_date
        );
        return block?.id ?? null;
    }, [session, periodBlocks]);

    const activeBlock = useMemo(() => {
        if (!periodBlocks || !resolvedBlockId) return null;
        return periodBlocks.find((b) => b.id === resolvedBlockId) ?? null;
    }, [periodBlocks, resolvedBlockId]);

    const { data: planSessions } = useGetTrainingSessionsQuery(planId!, {
        skip: !planId,
    });

    const { data: weeklyStructure } = useGetWeeklyStructureQuery(
        { planId: planId!, blockId: resolvedBlockId! },
        { skip: !planId || !resolvedBlockId }
    );

    const blockSessions = useMemo(() => {
        if (!planSessions || !resolvedBlockId) return [];
        return planSessions.filter((s) => s.period_block_id === resolvedBlockId);
    }, [planSessions, resolvedBlockId]);

    const nextScheduleDate = useMemo(() => {
        if (!session?.session_date) return null;
        const blockRange = activeBlock
            ? { start_date: activeBlock.start_date, end_date: activeBlock.end_date }
            : null;
        return resolveNextSessionScheduleDate(
            session.session_date,
            blockRange,
            weeklyStructure?.weeks ?? [],
            blockSessions,
        );
    }, [session?.session_date, activeBlock, weeklyStructure?.weeks, blockSessions]);

    const canScheduleNext = nextScheduleDate != null;
    const lacksWeeklyStructure =
        weeklyStructure != null && !hasConfiguredTrainingDays(weeklyStructure.weeks);
    const blockScheduleComplete =
        !!session?.session_date && !!activeBlock && weeklyStructure != null && nextScheduleDate == null;

    const {
        currentData: executionSummary,
        isLoading: summaryLoading,
        isFetching: summaryFetching,
        isError: summaryError,
    } = useGetSessionExecutionSummaryQuery(sessionId, { skip: !sessionId });
    const outcomePending = executionSummary == null && (summaryLoading || summaryFetching);
    const outcomeFailed = executionSummary == null && summaryError;

    const [validateSession, { isLoading: isValidating, data: validationData, error: validationError }] =
        useValidateSessionMutation();

    useEffect(() => {
        if (sessionId > 0) {
            validateSession({ trainingSessionId: sessionId });
        }
    }, [sessionId, validateSession]);

    const handleBack = useCallback(() => {
        const explicitTarget = readReviewBackTarget(location.state);
        if (explicitTarget) {
            navigate(explicitTarget);
            return;
        }
        navigateDashboardBack(navigate, location.state, "/dashboard/sessions");
    }, [navigate, location.state]);

    const handleViewSession = useCallback(() => {
        navigate(`/dashboard/session-programming/sessions/${sessionId}`, {
            state: returnToStateFromView(location),
        });
    }, [navigate, sessionId, location]);

    const handleSchedule = useCallback(() => {
        if (!session) return;

        const nextDate = nextScheduleDate;
        if (!nextDate) {
            if (blockScheduleComplete) {
                return;
            }
            showError(
                "No quedan días de entreno en este bloque para programar la siguiente sesión.",
            );
            return;
        }

        const params = new URLSearchParams();
        if (session.client_id) {
            params.set("clientId", String(session.client_id));
        }
        if (session.training_plan_id) {
            params.set("planId", String(session.training_plan_id));
        }
        params.set("date", nextDate);
        navigate(`/dashboard/session-programming/create-session?${params.toString()}`);
    }, [session, nextScheduleDate, blockScheduleComplete, navigate, showError]);

    const replicateFlow = useReplicateSessionFlow(
        session
            ? {
                  id: session.id,
                  session_name: session.session_name,
                  session_date: session.session_date,
                  training_plan_id: session.training_plan_id ?? null,
                  period_block_id: resolvedBlockId ?? session.period_block_id ?? null,
              }
            : { id: 0, session_name: "", session_date: null, training_plan_id: null, period_block_id: null }
    );

    const canReplicate = !!resolvedBlockId && !!session?.session_date;

    const handleConfirmDelete = useCallback(async () => {
        if (!session) return;
        await deleteSession({
            id: session.id,
            trainingPlanId: session.training_plan_id ?? null,
            clientId: session.client_id ?? null,
            trainerId: session.trainer_id ?? null,
        }).unwrap();
    }, [session, deleteSession]);

    const handleDeleted = useCallback(() => {
        if (!session) return;
        navigateAfterSessionDelete(navigate, location.state, session.id, {
            clientId: session.client_id,
        });
    }, [session, location.state, navigate]);

    if (!sessionId || isNaN(sessionId)) {
        return (
            <div className="px-4 lg:px-8 py-8">
                <Alert variant="error" title="ID de sesión inválido." />
            </div>
        );
    }

    if (isLoadingSession) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <LoadingSpinner size="lg" />
                <p className="text-sm text-muted-foreground">Cargando revisión...</p>
            </div>
        );
    }

    if (isErrorSession || !session) {
        return (
            <div className="px-4 lg:px-8 py-8">
                <Alert variant="error" title="No se pudo cargar la sesión." />
            </div>
        );
    }

    const coherenceWarnings = effectiveCoherence?.coherence_warnings ?? [];
    const qualitiesLine = (() => {
        const mix = effectiveCoherence?.coherence_report?.phase_intent?.mix;
        if (!mix || Object.keys(mix).length === 0) return null;
        return Object.entries(mix)
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([slug, percentage]) => {
                const name =
                    physicalQualities?.find((quality) => quality.slug === slug)?.name ??
                    slug;
                return `${name} ${percentage} %`;
            })
            .join(" · ");
    })();

    return (
        <>
            <div className={SESSION_REVIEW_PAGE}>
                <div className={SESSION_REVIEW_GLOW} aria-hidden />
                <div className={SESSION_REVIEW_STACK}>
                <SessionReviewHeader
                    session={session}
                    canScheduleNext={canScheduleNext}
                    blockScheduleComplete={blockScheduleComplete}
                    lacksWeeklyStructure={lacksWeeklyStructure}
                    hasAthleteRecords={executionSummary?.has_athlete_records}
                    onBack={handleBack}
                    onSchedule={handleSchedule}
                />

                <SessionReviewPlanTable
                    session={session}
                    outcome={resolveSessionOutcome(executionSummary)}
                    outcomePending={outcomePending}
                    outcomeFailed={outcomeFailed}
                    qualitiesLine={qualitiesLine}
                />

                <SessionReviewAlignment
                    session={session}
                    validationData={validationData}
                    isValidating={isValidating}
                    validationError={validationError}
                    coherenceWarnings={coherenceWarnings}
                    executionSummary={executionSummary}
                    outcomePending={outcomePending}
                    outcomeFailed={outcomeFailed}
                    onRetryValidation={() => {
                        if (sessionId > 0) validateSession({ trainingSessionId: sessionId });
                    }}
                />
                </div>
            </div>

            <DashboardFixedFooter className={SESSION_REVIEW_FOOTER_SHELL}>
                <div className={SESSION_REVIEW_FOOTER_ROW}>
                    <Button
                        variant="outline-primary"
                        size="sm"
                        className={SESSION_REVIEW_FOOTER_VIEW_ACTION}
                        onClick={handleViewSession}
                    >
                        <Eye className="size-3.5 shrink-0" aria-hidden />
                        Ver sesión
                    </Button>
                    <div className={SESSION_REVIEW_FOOTER_MGMT}>
                        {canReplicate ? (
                            <Button
                                variant="ghost-primary"
                                size="sm"
                                onClick={replicateFlow.openModal}
                            >
                                <Copy className="size-3.5 shrink-0" aria-hidden />
                                Replicar
                            </Button>
                        ) : null}
                        <SessionPrescriptionEditAction
                            sessionId={sessionId}
                            session={session}
                            label="Editar"
                            buttonVariant="ghost-primary"
                        />
                        {session.status === "planned" && executionSummary != null && executionSummary.has_athlete_records !== true ? (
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
                </div>
            </DashboardFixedFooter>

            <TrainingSessionDeleteConfirmModal
                isOpen={showDeleteModal}
                sessionName={session.session_name}
                isDeleting={isDeleting}
                onClose={() => setShowDeleteModal(false)}
                onConfirmDelete={handleConfirmDelete}
                onDeleted={handleDeleted}
            />

            <ReplicateSessionModal
                isOpen={replicateFlow.isOpen}
                onClose={() => replicateFlow.setIsOpen(false)}
                weeks={replicateFlow.weeks}
                selectedWeeks={replicateFlow.selectedWeeks}
                onToggleWeek={replicateFlow.toggleWeek}
                onReplicate={replicateFlow.handleReplicate}
                isLoading={replicateFlow.isReplicating}
                sessionName={session.session_name}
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
        </>
    );
};
