/**
 * useAthleteSessionLog.ts — Registro al final FE-3 (sheet por bloque, BE-1/BE-2, offline).
 * Pasa de 400: el sheet, el borrador y el cierre de un bloque viven en el mismo hook.
 * Un POST online retira el pendiente de esa serie para no dejar el cierre bloqueado.
 * @author Frontend Team
 * @since v8.3.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AthleteRunBlockStatus } from "@nexia/shared/types/athleteRunProgress";
import {
    useGetAthleteRunProgressQuery,
    usePostAthleteRunNotPerformedMutation,
} from "@nexia/shared/api/athleteApi";
import {
    useAthleteDropPendingExecutionPoster,
    useAthleteDropPendingNotePoster,
    useAthleteDropPendingTimedPoster,
} from "@/hooks/athlete/useAthleteDropPendingPosters";
import { queueExerciseNoteLog } from "@nexia/shared/offline/athleteSessionSync";
import { useUpdateTrainingSessionMutation } from "@nexia/shared/api/trainingSessionsApi";
import type { AthleteRunExecutionCreate, AthleteRunTimedResultCreate } from "@nexia/shared/types/athleteRunReference";
import type { SessionBlockExerciseUpdate } from "@nexia/shared/types/sessionProgramming";
import { useAthleteContext } from "@nexia/shared/hooks/athlete/useAthleteContext";
import { useOfflineSessionLog } from "@nexia/shared/hooks/offline";
import { AthletePendingSyncError } from "@nexia/shared/offline/athleteSessionPendingWork";
import { athleteSyncStopMessage } from "@nexia/shared/offline/athleteSessionSyncErrors";
import type { SessionStructureView } from "@nexia/shared/sessionProgramming/sessionBlockView";
import { formatAthleteBlockSaveError } from "@nexia/shared/utils/athlete/athleteLoggingUtils";
import {
    buildBlockSavePayloads,
    buildInitialBlockDraft,
    buildSessionLogBlocks,
    countPendingLogBlocks,
    validateBlockDraft,
    type AthleteSessionLogBlockDraft,
    type AthleteSessionLogBlockModel,
    type AthleteSessionLogBlockSaveTouch,
} from "@nexia/shared/utils/athlete/athleteSessionLogUtils";
import { consumeRegistrationPerformedOnForPost } from "@nexia/shared/utils/athlete/athleteSessionPerformedOn";
import { flattenRunStepsToFlatExercises, buildAthleteRunSteps } from "@nexia/shared/utils/athlete/buildAthleteRunSteps";
import {
    resolveAthleteSessionRegistrationEditable,
} from "@nexia/shared/utils/athlete/athleteSessionRegistrationPolicy";
import { flattenAthleteExercises } from "@nexia/shared/utils/athlete/athleteSessionUtils";
import type { AthleteExerciseNoteUpsert } from "@nexia/shared/utils/athlete/athleteExerciseNoteUtils";

export interface UseAthleteSessionLogOptions {
    sessionId: number;
    view: SessionStructureView;
    sessionName: string;
    sessionDate?: string | null;
    sessionPerformedOn?: string | null;
    enabled?: boolean;
}

function withRegistrationPerformedOn<T extends { performed_on?: string | null }>(
    payload: T,
    getPerformedOn: () => string | undefined
): T {
    const performedOn = getPerformedOn();
    return performedOn ? { ...payload, performed_on: performedOn } : payload;
}

export function useAthleteSessionLog({
    sessionId,
    view,
    sessionName,
    sessionDate = null,
    sessionPerformedOn = null,
    enabled = true,
}: UseAthleteSessionLogOptions) {
    const performedOnFrozenRef = useRef<string | undefined>(undefined);
    const { clientId } = useAthleteContext();
    const [logMode, setLogMode] = useState(false);
    const [activeBlockId, setActiveBlockId] = useState<number | null>(null);
    const [blockDraft, setBlockDraft] = useState<AthleteSessionLogBlockDraft | null>(null);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [isSavingBlock, setIsSavingBlock] = useState(false);
    const [optimisticBlockStatus, setOptimisticBlockStatus] = useState<
        Map<number, AthleteRunBlockStatus>
    >(() => new Map());

    const {
        data: progress,
        isLoading: isProgressLoading,
        isFetching: isProgressFetching,
        isError: isProgressError,
        refetch: refetchProgress,
    } = useGetAthleteRunProgressQuery(sessionId, {
        skip: !sessionId || !enabled,
    });

    useEffect(() => {
        setLogMode(false);
        setActiveBlockId(null);
        setBlockDraft(null);
        setSaveError(null);
        setOptimisticBlockStatus(new Map());
        performedOnFrozenRef.current = undefined;
    }, [sessionId]);

    const getPerformedOnForPost = useCallback(
        () =>
            consumeRegistrationPerformedOnForPost({
                frozenRef: performedOnFrozenRef,
                sessionDate,
                sessionPerformedOn,
            }),
        [sessionDate, sessionPerformedOn]
    );

    const postExecution = useAthleteDropPendingExecutionPoster();
    const postTimedResult = useAthleteDropPendingTimedPoster();
    const [postNotPerformed] = usePostAthleteRunNotPerformedMutation();
    const putExerciseNote = useAthleteDropPendingNotePoster();
    const [updateSession] = useUpdateTrainingSessionMutation();

    const runSteps = useMemo(() => buildAthleteRunSteps(view), [view]);
    const flatExercises = useMemo(
        () =>
            flattenAthleteExercises(view).length > 0
                ? flattenAthleteExercises(view)
                : flattenRunStepsToFlatExercises(runSteps),
        [view, runSteps]
    );

    const offlineAdapter = useMemo(
        () => ({
            updateExercise: async (
                _blockExerciseId: number,
                _data: SessionBlockExerciseUpdate
            ) => {
                /* registro al final no usa legacy agregado */
            },
            completeSession: async (sid: number) => {
                await updateSession({ id: sid, body: { status: "completed" } }).unwrap();
            },
            postExecution: async (payload: AthleteRunExecutionCreate) => {
                await postExecution(payload).unwrap();
            },
            postTimedResult: async (payload: AthleteRunTimedResultCreate) => {
                await postTimedResult(payload).unwrap();
            },
            putExerciseNote: async (payload: AthleteExerciseNoteUpsert) => {
                await putExerciseNote(payload).unwrap();
            },
        }),
        [postExecution, postTimedResult, putExerciseNote, updateSession]
    );

    const {
        isOnline,
        pendingCount: syncPendingCount,
        registrationSyncBlocked,
        syncRejected,
        canSendWithoutEffort,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
        logExecution,
        logTimedResult,
        finishSession,
        refreshPendingCount,
    } = useOfflineSessionLog({
        sessionId,
        clientId,
        sessionName,
        flatExercises,
        adapter: offlineAdapter,
        onSynced: () => {
            void refetchProgress();
            setOptimisticBlockStatus(new Map());
        },
    });

    const registrationEditable = resolveAthleteSessionRegistrationEditable({
        sessionDate,
        progressRegistrationEditable: progress?.registration_editable,
    });

    const baseLogBlocks = useMemo(
        () =>
            buildSessionLogBlocks(view, progress, {
                allowPendingHighlight: registrationEditable,
            }),
        [view, progress, registrationEditable]
    );

    const logBlocks = useMemo(
        () =>
            baseLogBlocks.map((block) => {
                const override = optimisticBlockStatus.get(block.sessionBlockId);
                if (!override || override === block.status) return block;
                return {
                    ...block,
                    status: override,
                    isPendingHighlight:
                        registrationEditable &&
                        override === "pending" &&
                        block.hasRegisterableSteps,
                    summaryLine:
                        override === "registered" && !block.summaryLine
                            ? "Guardado · pendiente de sincronizar"
                            : block.summaryLine,
                };
            }),
        [baseLogBlocks, optimisticBlockStatus, registrationEditable]
    );

    const pendingBlockCount = useMemo(() => countPendingLogBlocks(logBlocks), [logBlocks]);

    useEffect(() => {
        if (!progress?.blocks.length) return;
        setOptimisticBlockStatus((prev) => {
            if (prev.size === 0) return prev;
            const next = new Map(prev);
            for (const [blockId, status] of prev) {
                const server = progress.blocks.find((b) => b.session_block_id === blockId);
                if (server && server.status === status) {
                    next.delete(blockId);
                }
            }
            return next.size === prev.size ? prev : next;
        });
    }, [progress]);

    const activeBlock = useMemo(
        () => logBlocks.find((b) => b.sessionBlockId === activeBlockId) ?? null,
        [activeBlockId, logBlocks]
    );

    const registrationKnown =
        !enabled || isProgressError || (!isProgressLoading && progress != null);

    const openBlock = useCallback(
        (block: AthleteSessionLogBlockModel) => {
            if (!registrationEditable) {
                return;
            }
            setSaveError(null);
            setActiveBlockId(block.sessionBlockId);
            setBlockDraft(null);
        },
        [registrationEditable]
    );

    useEffect(() => {
        if (!activeBlock || isProgressLoading || isProgressError || !progress) return;
        if (!registrationEditable) return;
        setBlockDraft((prev) => {
            if (prev !== null) return prev;
            return buildInitialBlockDraft(activeBlock, progress);
        });
    }, [
        activeBlock,
        isProgressLoading,
        isProgressError,
        progress,
        registrationEditable,
    ]);

    const closeBlock = useCallback(() => {
        setActiveBlockId(null);
        setBlockDraft(null);
        setSaveError(null);
    }, []);

    const hasProgressSnapshot = progress != null;

    const enterLogMode = useCallback(() => {
        if (!registrationEditable || isProgressError || !hasProgressSnapshot) {
            return;
        }
        setLogMode(true);
    }, [hasProgressSnapshot, isProgressError, registrationEditable]);

    const blockSheetState = useMemo((): null | "loading" | "error" | "closed" | "ready" => {
        if (activeBlockId == null) return null;
        if (isProgressError) return "error";
        if (!registrationEditable) return "closed";
        if (isProgressLoading || !progress || !blockDraft) return "loading";
        return "ready";
    }, [
        activeBlockId,
        blockDraft,
        isProgressError,
        isProgressLoading,
        progress,
        registrationEditable,
    ]);
    const exitLogMode = useCallback(() => {
        setLogMode(false);
        closeBlock();
    }, [closeBlock]);

    useEffect(() => {
        if (!registrationEditable) {
            setLogMode(false);
            setActiveBlockId(null);
            setBlockDraft(null);
        }
    }, [registrationEditable]);

    const saveActiveBlock = useCallback(async (touch?: AthleteSessionLogBlockSaveTouch) => {
        if (!activeBlock) return;
        if (isProgressLoading || !progress) {
            setSaveError("Espera a que cargue tu registro guardado antes de guardar.");
            return;
        }
        if (!blockDraft) return;
        if (!registrationEditable) {
            setSaveError(
                "El plazo para registrar o editar esta sesión ha cerrado (máximo 7 días después)."
            );
            return;
        }
        const validation = validateBlockDraft(activeBlock, blockDraft);
        if (validation) {
            setSaveError(validation);
            return;
        }

        setIsSavingBlock(true);
        setSaveError(null);
        try {
            const { executions, timed, exerciseNotes, notPerformedSteps } =
                buildBlockSavePayloads(sessionId, activeBlock, blockDraft, { touch });

            const needsNotPerformedOnline =
                notPerformedSteps.length > 0 ||
                (!activeBlock.hasRegisterableSteps && blockDraft.mobilityDone === false);

            if (!isOnline && needsNotPerformedOnline) {
                setSaveError(
                    "«No realizado» necesita conexión. Guarda cargas offline y márcalo al reconectar."
                );
                return;
            }

            for (const payload of executions) {
                const body = withRegistrationPerformedOn(
                    payload,
                    getPerformedOnForPost
                ) as AthleteRunExecutionCreate;
                if (isOnline) {
                    await postExecution(body).unwrap();
                } else {
                    await logExecution(body);
                }
            }

            for (const notePayload of exerciseNotes) {
                if (isOnline) {
                    await putExerciseNote(notePayload).unwrap();
                } else {
                    await queueExerciseNoteLog({
                        sessionId,
                        blockExerciseId: notePayload.block_exercise_id,
                        payload: notePayload,
                    });
                }
            }

            if (timed) {
                const timedBody = withRegistrationPerformedOn(
                    timed,
                    getPerformedOnForPost
                ) as AthleteRunTimedResultCreate;
                if (isOnline) {
                    await postTimedResult(timedBody).unwrap();
                } else {
                    await logTimedResult(timedBody);
                }
            }

            if (isOnline) {
                for (const payload of notPerformedSteps) {
                    await postNotPerformed(payload).unwrap();
                }

                if (
                    !activeBlock.hasRegisterableSteps &&
                    blockDraft.mobilityDone === false
                ) {
                    await postNotPerformed({
                        training_session_id: sessionId,
                        scope: "block",
                        session_block_id: activeBlock.sessionBlockId,
                    }).unwrap();
                }
            }

            const savedOffline =
                !isOnline &&
                (executions.length > 0 || timed != null || exerciseNotes.length > 0);
            if (savedOffline) {
                setOptimisticBlockStatus((prev) => {
                    const next = new Map(prev);
                    next.set(
                        activeBlock.sessionBlockId,
                        notPerformedSteps.length > 0 &&
                            executions.length === 0 &&
                            !timed
                            ? "not_performed"
                            : "registered"
                    );
                    return next;
                });
            }

            if (isOnline) {
                await refetchProgress();
            }
            await refreshPendingCount();
            closeBlock();
        } catch (err) {
            setSaveError(formatAthleteBlockSaveError(err));
        } finally {
            setIsSavingBlock(false);
        }
    }, [
        activeBlock,
        blockDraft,
        closeBlock,
        isOnline,
        logExecution,
        logTimedResult,
        postExecution,
        postNotPerformed,
        postTimedResult,
        putExerciseNote,
        refreshPendingCount,
        refetchProgress,
        isProgressLoading,
        progress,
        registrationEditable,
        sessionId,
        getPerformedOnForPost,
    ]);

    const markBlockNotPerformed = useCallback(async () => {
        if (!activeBlock) return;
        if (!isOnline) {
            setSaveError(
                "Marcar el bloque como «No realizado» requiere conexión. Inténtalo al reconectar."
            );
            return;
        }
        setIsSavingBlock(true);
        setSaveError(null);
        try {
            await postNotPerformed({
                training_session_id: sessionId,
                scope: "block",
                session_block_id: activeBlock.sessionBlockId,
            }).unwrap();
            await refetchProgress();
            closeBlock();
        } catch {
            setSaveError("No se pudo marcar el bloque.");
        } finally {
            setIsSavingBlock(false);
        }
    }, [activeBlock, closeBlock, isOnline, postNotPerformed, refetchProgress, sessionId]);

    const forceCompleteSession = useCallback(async () => {
        setSaveError(null);
        try {
            await finishSession();
            return true;
        } catch (error) {
            setSaveError(
                error instanceof AthletePendingSyncError
                    ? error.message
                    : athleteSyncStopMessage(error) ||
                      "No se pudo cerrar la sesión. Revisa la conexión e inténtalo de nuevo."
            );
            return false;
        }
    }, [finishSession]);

    const completeSessionIfReady = useCallback(async () => {
        if (pendingBlockCount > 0 || syncPendingCount > 0) return false;
        if (!registrationEditable) {
            setSaveError(
                "El plazo para registrar o editar esta sesión ha cerrado (máximo 7 días después)."
            );
            return false;
        }
        setSaveError(null);
        try {
            if (isOnline) {
                await updateSession({ id: sessionId, body: { status: "completed" } }).unwrap();
            } else {
                await finishSession();
            }
            return true;
        } catch {
            setSaveError("No se pudo cerrar la sesión. Revisa la conexión e inténtalo de nuevo.");
            return false;
        }
    }, [
        finishSession,
        isOnline,
        pendingBlockCount,
        registrationEditable,
        sessionId,
        syncPendingCount,
        updateSession,
    ]);

    return {
        logMode,
        enterLogMode,
        exitLogMode,
        logBlocks,
        pendingBlockCount,
        progressPendingStepCount: progress?.pending_count ?? 0,
        isProgressLoading: isProgressLoading || isProgressFetching,
        isProgressError,
        registrationKnown,
        blockSheetState,
        isOnline,
        syncPendingCount,
        syncRejected,
        canSendWithoutEffort,
        registrationSyncBlocked,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
        activeBlock,
        blockDraft,
        setBlockDraft,
        openBlock,
        closeBlock,
        saveActiveBlock,
        markBlockNotPerformed,
        saveError,
        isSavingBlock,
        registrationEditable,
        hasProgressSnapshot,
        completeSessionIfReady,
        forceCompleteSession,
        refetchProgress,
    };
}
