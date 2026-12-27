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
import { useGetActivePlanByClientQuery } from "@nexia/shared/api/trainingPlansApi";
import type { InjuryWithDetails } from "@nexia/shared/types/injuries";
import { SessionDayGoalsCard } from "@/components/sessionProgramming/editor/SessionDayGoalsCard";
import { SessionDayNotice } from "@/components/sessionProgramming/editor/SessionDayNotice";
import { SessionLoadMeters } from "@/components/sessionProgramming/editor/SessionLoadMeters";
import { injuriesText, sessionLoadNote } from "@/components/sessionProgramming/editor/sessionEditorPresentation";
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
    hidePhaseAlert = false,
    onMoveToPlan,
}) => {
    const navigate = useNavigate();
    const location = useLocation();
    const planOfDay = useGetActivePlanByClientQuery(
        { clientId, sessionDate: form.sessionDate },
        { skip: followsPlan },
    );
    const activePlan = planOfDay.currentData;
    const isPlanOfDayKnown = followsPlan || !planOfDay.isFetching || activePlan !== undefined;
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
                isPlanOfDayKnown ? (
                    <SessionDayNotice
                        isStandalone={!followsPlan}
                        activePlanName={activePlan ? activePlan.display_name || activePlan.name : null}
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
                <SessionLoadMeters
                    volume={volume}
                    intensity={intensity}
                    reference={dayPlan.load.blockReference}
                    note={sessionLoadNote({
                        volume,
                        intensity,
                        isSaved: isLoadSaved,
                        isTouched: isLoadTouched,
                        reference: dayPlan.load.blockReference,
                        source: dayPlan.load.source,
                    })}
                    onChange={onLoadChange}
                />
            }
        />
    );
};
