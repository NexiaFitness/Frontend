/**
 * OrgClientFigures.tsx — Los cuatro datos con los que se abre la ficha de un cliente.
 * Contexto: cumplimiento, última sesión, próxima y primera. Dos columnas en móvil, cuatro desde 768.
 * Notas de mantenimiento: son sesiones de entrenamiento. Las citas tienen su propia sección.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import type { OrgClientHistory } from "@nexia/shared";
import { orgClientHistoryEventDate } from "./orgClientHistoryCopy";
import {
    ORG_CLIENT_FIGURE_LABEL,
    ORG_CLIENT_FIGURE_VALUE,
    ORG_CLIENT_FIGURES,
    ORG_CLIENT_HISTORY_FIRST_SESSION,
} from "./orgClientHistoryPresentation";
import { adherenceLabel, lastSessionLabel, nextSessionLabel } from "./orgSupervisionCopy";
import {
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NEXT_SESSION,
} from "./organizationPortalPresentation";

function Figure({ label, value }: { label: string; value: string }) {
    return (
        <div className="min-w-0">
            <dt className={ORG_CLIENT_FIGURE_LABEL}>{label}</dt>
            <dd className={ORG_CLIENT_FIGURE_VALUE}>{value}</dd>
        </div>
    );
}

export const OrgClientFigures: React.FC<{ history: OrgClientHistory; today: Date }> = ({ history, today }) => (
    <dl className={ORG_CLIENT_FIGURES}>
        <Figure
            label={ORG_COLUMN_ADHERENCE}
            value={adherenceLabel(
                history.adherence_status,
                history.adherence_completed,
                history.adherence_due,
                history.adherence_ratio,
            )}
        />
        <Figure label={ORG_COLUMN_LAST_SESSION} value={lastSessionLabel(history.last_completed_on, today)} />
        <Figure label={ORG_COLUMN_NEXT_SESSION} value={nextSessionLabel(history.next_session_on, today)} />
        <Figure
            label={ORG_CLIENT_HISTORY_FIRST_SESSION}
            value={history.first_session_on == null ? "—" : orgClientHistoryEventDate(history.first_session_on)}
        />
    </dl>
);
