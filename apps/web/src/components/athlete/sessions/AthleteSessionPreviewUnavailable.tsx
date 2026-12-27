/**
 * AthleteSessionPreviewUnavailable.tsx — Preview sin sesión usable.
 * Contexto: extraído de AthleteSessionPreviewPage para no superar 600 líneas.
 * Fallo de red: Reintentar. Sesión ausente: Mis sesiones como primary.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { AthleteQueryErrorState } from "@/components/athlete/feedback/AthleteQueryErrorState";
import { ATHLETE_QUERY_ERROR_COPY } from "@/components/athlete/feedback/athleteQueryErrorPresentation";

export interface AthleteSessionPreviewUnavailableProps {
    loadError: boolean;
    onRetry: () => void;
    onOpenSessions: () => void;
}

export const AthleteSessionPreviewUnavailable: React.FC<
    AthleteSessionPreviewUnavailableProps
> = ({ loadError, onRetry, onOpenSessions }) => {
    if (loadError) {
        return (
            <AthleteQueryErrorState
                title={ATHLETE_QUERY_ERROR_COPY.previewLoad.title}
                body={ATHLETE_QUERY_ERROR_COPY.previewLoad.body}
                onRetry={onRetry}
                onBack={onOpenSessions}
                backLabel={ATHLETE_QUERY_ERROR_COPY.sessionsCta}
            />
        );
    }

    return (
        <AthleteQueryErrorState
            title={ATHLETE_QUERY_ERROR_COPY.previewMissing.title}
            body={ATHLETE_QUERY_ERROR_COPY.previewMissing.body}
            primaryLabel={ATHLETE_QUERY_ERROR_COPY.sessionsCta}
            onPrimary={onOpenSessions}
        />
    );
};
