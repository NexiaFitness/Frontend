/**
 * SessionReviewAlignment.tsx — Lesión, qué revisar y músculos de la revisión.
 *
 * Contexto: la revisión ya no repite las cuatro tarjetas de validación. Lo que falla
 * se dice una vez; lo que va bien queda detrás de «Ver detalle».
 */

import { useState } from "react";

import { useSessionStructureView } from "@nexia/shared/hooks/sessionProgramming/useSessionStructureView";
import { useWeeklyClientVolumePanel } from "@nexia/shared/hooks/sessionProgramming/useWeeklyClientVolumePanel";
import type { SessionValidationOut } from "@nexia/shared/types/sessionValidation";
import type { TrainingSession } from "@nexia/shared/types/trainingSessions";
import type { SessionExecutionSummary } from "@nexia/shared/types/trainerSetExecutions";

import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner } from "@/components/ui/feedback";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";

import { ConstructorDayBody } from "./ConstructorDayBody";
import { SessionReviewMuscleWork } from "./SessionReviewMuscleWork";
import { SessionValidationContent } from "./SessionValidationContent";
import {
    injuryReviewLines,
    sessionReviewFailures,
    sessionReviewOkLine,
    sessionReviewWeekNote,
} from "./sessionReviewCheck";
import {
    SESSION_REVIEW_ALERT_PANEL,
    SESSION_REVIEW_NOTES_SHELL,
    SESSION_REVIEW_MUSCLES_DONE,
    SESSION_REVIEW_MUSCLES_PLANNED,
    SESSION_REVIEW_MUSCLES_WORKED,
    SESSION_REVIEW_OUTCOME_ERROR,
    SESSION_REVIEW_OUTCOME_LOADING,
    SESSION_REVIEW_SUMMARY_BODY,
    SESSION_REVIEW_SUMMARY_CARD,
    SESSION_REVIEW_SUMMARY_HEADER,
    SESSION_REVIEW_SUMMARY_TITLE,
} from "./sessionReviewPresentation";
import { stripLegacyCoherenceFromNotes } from "./coherenceConclusionsPresentation";

export function SessionReviewAlignment({
    session,
    validationData,
    isValidating,
    validationError,
    coherenceWarnings,
    executionSummary,
    outcomePending,
    outcomeFailed,
    onRetryValidation,
}: {
    session: TrainingSession;
    validationData: SessionValidationOut | null | undefined;
    isValidating: boolean;
    validationError: unknown;
    coherenceWarnings: Array<{ message: string }>;
    executionSummary: SessionExecutionSummary | undefined;
    outcomePending: boolean;
    outcomeFailed: boolean;
    onRetryValidation: () => void;
}) {
    const [detailOpen, setDetailOpen] = useState(false);
    const structure = useSessionStructureView(session.id);
    const weekly = useWeeklyClientVolumePanel({
        clientId: session.client_id,
        sessionDateYmd: session.session_date ?? "",
        plannedVolume1to10: session.planned_volume ?? null,
        excludeTrainingSessionId: session.id,
        includeStandalone: true,
        draftExercises: structure.loadDraft,
        draftPending: structure.isLoading,
        intent: "edit_session",
    });
    const completed = session.status === "completed";
    const safetyFailed = weekly.isError || structure.isError;
    const safetyKnown = weekly.isReady && !weekly.isLoading && !safetyFailed;
    const reviewPending =
        (isValidating && validationData == null) || weekly.isLoading || structure.isLoading;
    const injuries = safetyKnown ? injuryReviewLines(weekly.safetyFlags) : [];
    const failures = sessionReviewFailures({
        validation: validationData,
        rows: weekly.rows,
        coherenceWarnings,
        planDeviationReasons: completed ? (executionSummary?.plan_deviation_reasons ?? []) : [],
    });
    // Con algo registrado manda lo hecho; sin registros se enseña lo previsto.
    const muscleWork = executionSummary?.muscle_work ?? null;
    const plannedTitle = completed ? SESSION_REVIEW_MUSCLES_PLANNED : SESSION_REVIEW_MUSCLES_WORKED;
    const musclesTitle = muscleWork ? SESSION_REVIEW_MUSCLES_DONE : plannedTitle;
    const weekNote = !reviewPending && safetyKnown ? sessionReviewWeekNote(weekly.rows) : null;
    const reviewAnswered =
        !reviewPending && validationError == null && validationData != null && safetyKnown;
    const retrySafety = () => {
        structure.refetch();
        weekly.retry();
    };
    const trainerNotes = stripLegacyCoherenceFromNotes(session.notes);
    const exerciseNotes = executionSummary?.exercise_notes ?? [];

    return (
        <div className="space-y-5">
            {injuries.length > 0 ? (
                <section className={SESSION_REVIEW_ALERT_PANEL} aria-label="Lesión">
                    <NexiaGlassAccentRim />
                    <div className={SESSION_REVIEW_SUMMARY_HEADER}>
                        <p className={SESSION_REVIEW_SUMMARY_TITLE}>Lesión</p>
                    </div>
                    <ul className="relative z-[1] space-y-2 px-4 py-3 sm:px-5">
                        {injuries.map((line) => (
                            <li key={line} className="text-sm text-foreground">
                                {line}
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}

            <section className={SESSION_REVIEW_SUMMARY_CARD} aria-label="Qué revisar">
                <NexiaGlassAccentRim />
                <div className={SESSION_REVIEW_SUMMARY_HEADER}>
                    <p className={SESSION_REVIEW_SUMMARY_TITLE}>Qué revisar</p>
                </div>
                <div className={SESSION_REVIEW_SUMMARY_BODY}>
                    {reviewPending ? (
                        <div className="flex items-center gap-2">
                            <LoadingSpinner size="sm" />
                            <span className="text-sm text-muted-foreground">
                                Revisando la sesión…
                            </span>
                        </div>
                    ) : null}
                    {validationError != null ? (
                        <Alert
                            variant="error"
                            title="No se pudo revisar la sesión"
                            description="Inténtalo de nuevo."
                            action={
                                <Button type="button" variant="ghost-primary" size="sm" onClick={onRetryValidation}>
                                    Reintentar
                                </Button>
                            }
                        />
                    ) : null}
                    {safetyFailed ? (
                        <Alert
                            variant="error"
                            title="No se pudo comprobar la seguridad"
                            description="La lesión y las series del día no se han podido leer."
                            action={
                                <Button type="button" variant="ghost-primary" size="sm" onClick={retrySafety}>
                                    Reintentar
                                </Button>
                            }
                        />
                    ) : null}
                    {!reviewPending && validationError == null && failures.length > 0 ? (
                        <ul className="space-y-2">
                            {failures.map((line) => (
                                <li key={line} className="text-sm text-foreground">
                                    {line}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                    {reviewAnswered && failures.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nada que revisar.</p>
                    ) : null}
                    {weekNote ? (
                        <p className="text-sm text-muted-foreground">{weekNote}</p>
                    ) : null}
                    {!reviewPending && validationError == null ? (
                        <p className="text-sm text-muted-foreground">
                            {sessionReviewOkLine({
                                validation: validationData,
                                safetyFlags: weekly.safetyFlags,
                                safetyKnown,
                            })}{" "}
                            <Button
                                type="button"
                                variant="ghost-primary"
                                size="sm"
                                onClick={() => setDetailOpen((open) => !open)}
                            >
                                {detailOpen ? "Ocultar detalle" : "Ver detalle"}
                            </Button>
                        </p>
                    ) : null}
                    {detailOpen ? (
                        <SessionValidationContent
                            data={validationData ?? null}
                            isLoading={isValidating}
                            error={validationError ?? null}
                            layout="stack"
                            muscleVolumeRows={weekly.rows}
                            muscleVolumeLoading={weekly.isLoading}
                            muscleVolumeError={weekly.isError || structure.isError}
                            onRetryMuscleVolume={() => {
                                structure.refetch();
                                weekly.retry();
                            }}
                            missingDayPatterns={weekly.missingDayPatterns}
                            dayLabel={weekly.dayLabel}
                        />
                    ) : null}
                </div>
            </section>

            <section className={SESSION_REVIEW_SUMMARY_CARD} aria-label={musclesTitle}>
                <NexiaGlassAccentRim />
                <div className={SESSION_REVIEW_SUMMARY_HEADER}>
                    <p className={SESSION_REVIEW_SUMMARY_TITLE}>{musclesTitle}</p>
                </div>
                <div className={SESSION_REVIEW_SUMMARY_BODY}>
                    {outcomePending ? (
                        <p className="text-sm text-muted-foreground">
                            {SESSION_REVIEW_OUTCOME_LOADING}
                        </p>
                    ) : muscleWork ? (
                        <SessionReviewMuscleWork
                            muscles={muscleWork}
                            unknownBlocks={executionSummary?.muscle_work_unknown_blocks ?? []}
                        />
                    ) : weekly.isLoading ? (
                        <p className="text-sm text-muted-foreground">
                            Calculando las series del día…
                        </p>
                    ) : weekly.isError || structure.isError ? (
                        <Alert
                            variant="error"
                            title="No se pudieron cargar los músculos"
                        />
                    ) : (
                        <ConstructorDayBody
                            rows={weekly.rows}
                            missingPatterns={[]}
                            hideZero={completed}
                            hideWeekPhrases
                        />
                    )}
                    {outcomeFailed ? (
                        <p className="text-sm text-muted-foreground">
                            {SESSION_REVIEW_OUTCOME_ERROR}
                        </p>
                    ) : null}
                </div>
            </section>

            {trainerNotes || exerciseNotes.length > 0 ? (
                <section className={SESSION_REVIEW_SUMMARY_CARD} aria-label="Notas">
                    <NexiaGlassAccentRim />
                    <div className={SESSION_REVIEW_SUMMARY_HEADER}>
                        <p className={SESSION_REVIEW_SUMMARY_TITLE}>Notas</p>
                    </div>
                    <div className={`${SESSION_REVIEW_SUMMARY_BODY} space-y-3`}>
                        {trainerNotes ? (
                            <div className={SESSION_REVIEW_NOTES_SHELL}>
                                <p className="text-xs text-muted-foreground">De la sesión</p>
                                <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">
                                    {trainerNotes}
                                </p>
                            </div>
                        ) : null}
                        {exerciseNotes.map((row) => (
                            <div key={row.block_exercise_id} className={SESSION_REVIEW_NOTES_SHELL}>
                                <p className="text-sm font-medium text-foreground">
                                    {row.exercise_name}
                                </p>
                                {row.trainer_notes ? (
                                    <p className="mt-1 text-sm text-foreground">
                                        <span className="text-muted-foreground">
                                            Del entrenador:{" "}
                                        </span>
                                        {row.trainer_notes}
                                    </p>
                                ) : null}
                                {row.athlete_note ? (
                                    <p className="mt-1 text-sm text-foreground">
                                        <span className="text-muted-foreground">
                                            Del atleta:{" "}
                                        </span>
                                        {row.athlete_note}
                                    </p>
                                ) : null}
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}
        </div>
    );
}
