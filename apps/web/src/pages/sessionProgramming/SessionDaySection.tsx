/**
 * SessionDaySection.tsx — Une el plan del día con la tarjeta «Qué toca» en Crear y Editar.
 *
 * Contexto: aquí se decide el aviso del día y a dónde lleva cada acción; las piezas de
 * components/sessionProgramming/editor solo pintan.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { InjuryWithDetails } from "@nexia/shared/types/injuries";
import { SessionDayGoalsCard } from "@/components/sessionProgramming/editor/SessionDayGoalsCard";
import { SessionDayNotice } from "@/components/sessionProgramming/editor/SessionDayNotice";
import { SessionLoadMeters } from "@/components/sessionProgramming/editor/SessionLoadMeters";
import {
    injuriesText,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_MUTED,
    sessionLoadNote,
} from "@/components/sessionProgramming/editor/sessionEditorPresentation";
import type { SessionEditorForm } from "@/components/sessionProgramming/editor/sessionEditorTypes";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import { toLoadLevel } from "./useSessionEditorForm";
import type { SessionDayPlan } from "./useSessionDayPlan";

export interface SessionDaySectionProps {
    clientId: number;
    form: SessionEditorForm;
    dayPlan: SessionDayPlan;
    followsPlan: boolean;
    injuries: InjuryWithDetails[];
    /** La carga se guardará con la sesión. */
    isLoadSaved: boolean;
    isLoadTouched: boolean;
    onLoadChange: (patch: Pick<Partial<SessionEditorForm>, "plannedVolume" | "plannedIntensity">) => void;
    onUseBlockLoad: (volume: number, intensity: number) => void;
    /** Otro aviso de la página ya explica que no hay plan. */
    hidePhaseAlert?: boolean;
    onMoveToPlan?: () => void;
}

export const SessionDaySection: React.FC<SessionDaySectionProps> = ({
    clientId,
    form,
    dayPlan,
    followsPlan,
    injuries,
    isLoadSaved,
    isLoadTouched,
    onLoadChange,
    onUseBlockLoad,
    hidePhaseAlert = false,
    onMoveToPlan,
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { activePlanName } = dayPlan;
    const { blockReference } = dayPlan.load;
    const volume = toLoadLevel(form.plannedVolume);
    const intensity = toLoadLevel(form.plannedIntensity);

    return (
        <SessionDayGoalsCard
            sessionDate={form.sessionDate}
            followsPlan={followsPlan}
            hasPhase={dayPlan.day != null && !dayPlan.structureGap?.show}
            goals={dayPlan.goals}
            volumeNotes={dayPlan.volume.volumeNotes}
            qualities={dayPlan.qualities}
            injuries={injuriesText(injuries)}
            isLoading={dayPlan.isLoading}
            isError={dayPlan.volume.isError}
            onRetry={dayPlan.volume.retry}
            notice={
                followsPlan || activePlanName !== undefined ? (
                    <SessionDayNotice
                        isStandalone={!followsPlan}
                        activePlanName={activePlanName ?? null}
                        phaseAlert={hidePhaseAlert ? null : dayPlan.phaseAlert}
                        structureGap={dayPlan.structureGap}
                        onMoveToPlan={onMoveToPlan}
                        onCreatePlan={() =>
                            navigate(`/dashboard/training-plans/create?clientId=${clientId}`, {
                                state: { from: `${location.pathname}${location.search}` },
                            })
                        }
                        onConfigureWeek={(path) => navigate(path, { state: returnToStateFromView(location) })}
                    />
                ) : null
            }
            load={
                dayPlan.loadPending ? (
                    <p className={SESSION_EDITOR_MUTED}>{SESSION_EDITOR_COPY.loadingLoad}</p>
                ) : (
                    <SessionLoadMeters
                        volume={volume}
                        intensity={intensity}
                        reference={blockReference}
                        note={sessionLoadNote({
                            volume,
                            intensity,
                            isSaved: isLoadSaved,
                            isTouched: isLoadTouched,
                            reference: blockReference,
                            source: dayPlan.load.source,
                        })}
                        onChange={onLoadChange}
                        onUseBlockLoad={() => {
                            if (blockReference) onUseBlockLoad(blockReference.volume, blockReference.intensity);
                        }}
                    />
                )
            }
        />
    );
};
