/**
 * SessionDayNotice.tsx — Un solo aviso dentro de «Qué toca», según el día y el plan.
 *
 * Contexto: fuera del plan (con o sin plan ese día), plan sin fases, fecha fuera de fase, plan que
 * ya no cubre la fecha y semana sin configurar.
 * Notas de mantenimiento: en Editar no se puede pasar una sesión al plan (el contrato de
 * actualización no admite training_plan_id); sin `onMoveToPlan` el aviso solo informa.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import type { StructureGapViewModel } from "@/components/sessions/sessionDayContextPresentation";
import { SESSION_DAY_CONTEXT_COPY } from "@/components/sessions/sessionDayContextPresentation";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { SESSION_EDITOR_COPY, standalonePlanBody } from "./sessionEditorPresentation";

export interface SessionDayNoticeProps {
    isStandalone: boolean;
    /** Plan activo del cliente ese día; null si no hay. */
    activePlanName: string | null;
    phaseAlert: { title: string; body: string } | null;
    structureGap: StructureGapViewModel | null;
    onMoveToPlan?: () => void;
    onCreatePlan: () => void;
    onConfigureWeek: (path: string) => void;
}

const Action: React.FC<{ onClick: () => void; children: string }> = ({ onClick, children }) => (
    <Button type="button" variant="ghost-primary" size="sm" className="min-h-touch lg:min-h-0" onClick={onClick}>
        {children}
    </Button>
);

export const SessionDayNotice: React.FC<SessionDayNoticeProps> = ({
    isStandalone,
    activePlanName,
    phaseAlert,
    structureGap,
    onMoveToPlan,
    onCreatePlan,
    onConfigureWeek,
}) => {
    if (isStandalone && activePlanName) {
        return (
            <Alert
                variant="warning"
                title={SESSION_EDITOR_COPY.standaloneTitle}
                description={standalonePlanBody(activePlanName, onMoveToPlan != null)}
                action={
                    onMoveToPlan ? (
                        <Action onClick={onMoveToPlan}>{SESSION_EDITOR_COPY.moveToPlan}</Action>
                    ) : undefined
                }
            />
        );
    }
    if (isStandalone) {
        return (
            <Alert
                variant="info"
                title={SESSION_EDITOR_COPY.noPlanTitle}
                description={SESSION_EDITOR_COPY.noPlanBody}
                action={<Action onClick={onCreatePlan}>{SESSION_EDITOR_COPY.createPlan}</Action>}
            />
        );
    }
    if (phaseAlert) {
        return <Alert variant="warning" title={phaseAlert.title} description={phaseAlert.body} />;
    }
    const configurePath = structureGap?.configurePath;
    if (structureGap?.show) {
        return (
            <Alert
                variant="warning"
                data-testid="session-day-structure-gap"
                title={structureGap.message}
                action={
                    configurePath ? (
                        <Action onClick={() => onConfigureWeek(configurePath)}>
                            {SESSION_DAY_CONTEXT_COPY.configureWeekCta}
                        </Action>
                    ) : undefined
                }
            />
        );
    }
    return null;
};
