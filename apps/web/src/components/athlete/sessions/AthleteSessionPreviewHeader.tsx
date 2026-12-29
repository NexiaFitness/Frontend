/**
 * AthleteSessionPreviewHeader.tsx — Cabecera plana vista previa (V04, sin card hero).
 */

import React from "react";
import { Clock, Dumbbell } from "lucide-react";
import { AthleteSectionHeading } from "@/components/athlete/AthleteSectionHeading";
import { NexiaPremiumDivider } from "@/components/ui/surface/NexiaPremiumDivider";
import {
    ATHLETE_SESSION_META_PILL,
    ATHLETE_SESSION_PREVIEW_DATE,
    ATHLETE_SESSION_PREVIEW_HEADLINE,
    ATHLETE_SESSION_PREVIEW_PATTERNS,
    ATHLETE_SESSION_PREVIEW_PATTERNS_LABEL,
    ATHLETE_SESSION_PREVIEW_SUBLINE,
    ATHLETE_SESSION_STATUS_BADGE,
    resolveAthleteSessionStatusBadge,
} from "@/components/athlete/sessions/athleteSessionsPresentation";
import type { TrainingSession } from "@nexia/shared/types/trainingSessions";
import {
    formatAthleteSessionExerciseSetSummary,
    formatAthleteSessionPreviewDate,
    getSessionStatusLabel,
} from "@nexia/shared/utils/athlete/athleteSessionUtils";
import {
    resolveAthleteSessionDisplayTitle,
    resolveAthleteSessionQualitySubtitle,
    resolveAgendaTrainingPatternsForPreview,
    resolveAgendaTrainingSublineForPreview,
} from "@nexia/shared/utils/athlete/athleteAgendaViewUtils";
import { AthleteSessionPlannedLoadBars } from "@/components/athlete/AthleteSessionPlannedLoadBars";

export interface AthleteSessionPreviewHeaderProps {
    session: TrainingSession;
    exerciseCount: number;
    setCount: number;
}

export const AthleteSessionPreviewHeader: React.FC<AthleteSessionPreviewHeaderProps> = ({
    session,
    exerciseCount,
    setCount,
}) => {
    const statusVariant = resolveAthleteSessionStatusBadge(session);
    const patternSubline = resolveAgendaTrainingPatternsForPreview(session);
    const muscleSubline = resolveAgendaTrainingSublineForPreview(session);
    const title = resolveAthleteSessionDisplayTitle(session);
    const quality = resolveAthleteSessionQualitySubtitle(session);

    return (
        <header className="space-y-4">
            <span className={ATHLETE_SESSION_STATUS_BADGE[statusVariant]}>
                {getSessionStatusLabel(session)}
            </span>

            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <h1 className={ATHLETE_SESSION_PREVIEW_HEADLINE}>{title}</h1>
                    {quality ? (
                        <p className={ATHLETE_SESSION_PREVIEW_DATE}>{quality}</p>
                    ) : null}
                    {session.session_date ? (
                        <p className={ATHLETE_SESSION_PREVIEW_DATE}>
                            {formatAthleteSessionPreviewDate(session.session_date)}
                        </p>
                    ) : null}
                    {patternSubline ? (
                        <p className={ATHLETE_SESSION_PREVIEW_PATTERNS}>
                            <span className={ATHLETE_SESSION_PREVIEW_PATTERNS_LABEL}>
                                Patrones{" "}
                            </span>
                            {patternSubline}
                        </p>
                    ) : null}
                    {muscleSubline ? (
                        <p className={ATHLETE_SESSION_PREVIEW_SUBLINE}>{muscleSubline}</p>
                    ) : null}
                </div>
                <AthleteSessionPlannedLoadBars session={session} interactive />
            </div>

            <div className="flex flex-wrap gap-2">
                {session.planned_duration != null && (
                    <span className={ATHLETE_SESSION_META_PILL}>
                        <Clock className="size-3.5 text-primary/70" aria-hidden />
                        {session.planned_duration} min estimados
                    </span>
                )}
                <span className={ATHLETE_SESSION_META_PILL}>
                    <Dumbbell className="size-3.5 text-primary/70" aria-hidden />
                    {formatAthleteSessionExerciseSetSummary(exerciseCount, setCount)}
                </span>
            </div>

            <NexiaPremiumDivider className="w-full" />
        </header>
    );
};

export const AthleteSessionExercisesLabel: React.FC = () => (
    <AthleteSectionHeading title="Tu sesión" as="p" />
);
