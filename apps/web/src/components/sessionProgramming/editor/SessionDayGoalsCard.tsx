/**
 * SessionDayGoalsCard.tsx — «Qué toca»: qué pide el día, cuánto llevas puesto y con qué carga.
 *
 * Contexto: sustituye al panel «Hoy toca», al de volumen del día y a los medidores sueltos. Igual
 * en Crear y Editar. Fuera del plan no hay patrones, objetivos ni anillo: solo series puestas.
 * Notas de mantenimiento: solo pinta. Los datos vienen de useSessionDayPlan y las reglas de
 * sessionDayGoals (@nexia/shared). Patrones y músculos son informativos: no se pulsan.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { TriangleAlert } from "lucide-react";
import type { SessionDayGoals } from "@nexia/shared/training/sessionDayGoals";
import type { VolumeNotesOut } from "@nexia/shared/types/sessionLoad";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner } from "@/components/ui/feedback";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NexiaGoalTile } from "@/components/ui/surface/NexiaGoalTile";
import { QualityMixRing, type QualityMixRingItem } from "@/components/trainingPlans/periodization/QualityMixRing";
import { VolumeNotesBlock } from "@/components/sessionProgramming/VolumeNotesBlock";
import {
    extraMusclesLine,
    formatDayTitle,
    muscleTileTexts,
    SESSION_EDITOR_CARD,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_DAY_HEADER,
    SESSION_EDITOR_DAY_STACK,
    SESSION_EDITOR_DAY_TITLE,
    SESSION_EDITOR_FOOT,
    SESSION_EDITOR_FOOT_LOAD,
    SESSION_EDITOR_FOOT_RING,
    SESSION_EDITOR_INJURIES,
    SESSION_EDITOR_LABEL,
    SESSION_EDITOR_LOADING,
    SESSION_EDITOR_MUSCLES,
    SESSION_EDITOR_MUTED,
    SESSION_EDITOR_PATTERNS,
    SESSION_EDITOR_ROW_COUNT,
    SESSION_EDITOR_ROW_HEADER,
} from "./sessionEditorPresentation";

export interface SessionDayGoalsCardProps {
    sessionDate: string;
    followsPlan: boolean;
    /** El plan tiene una fase ese día: se enseñan los patrones. */
    hasPhase: boolean;
    goals: SessionDayGoals;
    volumeNotes: VolumeNotesOut | null;
    qualities: QualityMixRingItem[];
    /** «codo y rodilla»; null si no hay lesiones activas. */
    injuries: string | null;
    isLoading: boolean;
    isError: boolean;
    onRetry: () => void;
    /** Avisos del día: fuera del plan, sin fase, semana sin configurar. */
    notice?: React.ReactNode;
    /** Medidores de volumen e intensidad. */
    load: React.ReactNode;
}

const Muscles: React.FC<Pick<SessionDayGoalsCardProps, "goals" | "volumeNotes">> = ({ goals, volumeNotes }) => {
    const extraWork = extraMusclesLine(goals.extras, "direct");
    const support = extraMusclesLine(goals.extras, "support");
    return (
        <div className="space-y-2">
            {goals.muscles.length > 0 ? (
                <ul className={SESSION_EDITOR_MUSCLES} aria-label={SESSION_EDITOR_COPY.muscles}>
                    {goals.muscles.map((muscle) => (
                        <NexiaGoalTile
                            key={muscle.id}
                            label={muscle.name}
                            state={muscle.isDone ? "done" : "pending"}
                            fillPct={muscle.fillPct}
                            {...muscleTileTexts(muscle)}
                        />
                    ))}
                </ul>
            ) : (
                <p className={SESSION_EDITOR_MUTED}>{SESSION_EDITOR_COPY.musclesEmpty}</p>
            )}
            {goals.weekShortfall ? <p className={SESSION_EDITOR_MUTED}>{goals.weekShortfall}</p> : null}
            {goals.weekAboveUsual ? <p className={SESSION_EDITOR_MUTED}>{goals.weekAboveUsual}</p> : null}
            {extraWork ? (
                <p className={SESSION_EDITOR_MUTED}>{`${SESSION_EDITOR_COPY.extraWork}: ${extraWork}`}</p>
            ) : null}
            {support ? (
                <p className={SESSION_EDITOR_MUTED}>
                    {`${SESSION_EDITOR_COPY.support}: ${support}. ${SESSION_EDITOR_COPY.supportNote}`}
                </p>
            ) : null}
            <VolumeNotesBlock notes={volumeNotes} />
        </div>
    );
};

export const SessionDayGoalsCard: React.FC<SessionDayGoalsCardProps> = ({
    sessionDate,
    followsPlan,
    hasPhase,
    goals,
    volumeNotes,
    qualities,
    injuries,
    isLoading,
    isError,
    onRetry,
    notice,
    load,
}) => (
    <section className={SESSION_EDITOR_CARD} aria-labelledby="session-day-title" data-testid="session-day-goals">
        <NexiaGlassAccentRim />
        <div className={SESSION_EDITOR_DAY_STACK}>
            <div className={SESSION_EDITOR_DAY_HEADER}>
                <h2 id="session-day-title" className={SESSION_EDITOR_DAY_TITLE}>
                    {`${followsPlan ? "Qué toca el" : "Sesión del"} ${formatDayTitle(sessionDate)}`}
                </h2>
                {injuries ? (
                    <p className={SESSION_EDITOR_INJURIES}>
                        <TriangleAlert className="mt-px size-4 shrink-0" aria-hidden />
                        <span>{`${SESSION_EDITOR_COPY.injuries}: ${injuries}`}</span>
                    </p>
                ) : null}
            </div>
            {notice}
            {hasPhase ? (
                <div>
                    <div className={SESSION_EDITOR_ROW_HEADER}>
                        <h3 className={SESSION_EDITOR_LABEL}>
                            {`${SESSION_EDITOR_COPY.patterns} `}
                            {goals.patternsCoverageKnown && goals.patterns.length > 0 ? (
                                <span className={SESSION_EDITOR_ROW_COUNT}>
                                    {`${goals.coveredPatterns} de ${goals.patterns.length}`}
                                </span>
                            ) : null}
                        </h3>
                    </div>
                    {goals.patterns.length > 0 ? (
                        <ul className={SESSION_EDITOR_PATTERNS}>
                            {goals.patterns.map((pattern) => (
                                <NexiaGoalTile
                                    key={pattern.id}
                                    check={goals.patternsCoverageKnown}
                                    label={pattern.name}
                                    state={
                                        goals.patternsCoverageKnown && pattern.isCovered
                                            ? "done"
                                            : "pending"
                                    }
                                    statusText={
                                        goals.patternsCoverageKnown
                                            ? pattern.isCovered
                                                ? "puesto"
                                                : "falta"
                                            : SESSION_EDITOR_COPY.patternsPending
                                    }
                                />
                            ))}
                        </ul>
                    ) : (
                        <p className={SESSION_EDITOR_MUTED}>{SESSION_EDITOR_COPY.patternsEmpty}</p>
                    )}
                </div>
            ) : null}
            <div>
                <div className={SESSION_EDITOR_ROW_HEADER}>
                    <h3 className={SESSION_EDITOR_LABEL}>{SESSION_EDITOR_COPY.muscles}</h3>
                    {goals.muscles.length > 0 ? (
                        <span className={SESSION_EDITOR_MUTED}>
                            {goals.hasTargets ? SESSION_EDITOR_COPY.musclesUnit : SESSION_EDITOR_COPY.musclesUnitFree}
                        </span>
                    ) : null}
                </div>
                {isLoading ? (
                    <div className={SESSION_EDITOR_LOADING} role="status">
                        <LoadingSpinner size="sm" />
                        {SESSION_EDITOR_COPY.loadingGoals}
                    </div>
                ) : isError ? (
                    <Alert
                        variant="error"
                        title={SESSION_EDITOR_COPY.goalsError}
                        description={SESSION_EDITOR_COPY.goalsErrorHint}
                        action={
                            <Button type="button" variant="ghost-primary" size="sm" onClick={onRetry}>
                                {SESSION_EDITOR_COPY.retry}
                            </Button>
                        }
                    />
                ) : (
                    <Muscles goals={goals} volumeNotes={volumeNotes} />
                )}
            </div>
            <div className={SESSION_EDITOR_FOOT}>
                <div className={SESSION_EDITOR_FOOT_LOAD}>{load}</div>
                {qualities.length > 0 ? (
                    <div className={SESSION_EDITOR_FOOT_RING}>
                        <QualityMixRing
                            title={SESSION_EDITOR_COPY.qualities}
                            hint={SESSION_EDITOR_COPY.qualitiesHint}
                            items={qualities}
                        />
                    </div>
                ) : null}
            </div>
        </div>
    </section>
);
