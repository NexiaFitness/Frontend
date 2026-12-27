/**
 * AthleteQueryErrorState.tsx — Estado de pantalla cuando falla la carga atleta.
 * Contexto: si el aviso es el único contenido útil, ScreenStateCard (no Alert).
 * Jerarquía: Reintentar primary; Volver ghost-primary con ArrowLeft.
 * Contratos: DESIGN_PREMIUM.md §4.4 y §5.2, DESIGN_MOBILE_FIRST_ATLETA.md (touch 48).
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/buttons";
import { ScreenStateCard } from "@/components/ui/feedback/ScreenStateCard";
import { SCREEN_STATE_INLINE_CLASS } from "@/components/ui/feedback/screenStatePresentation";
import { ALERT_ACTION_ICON_CLASS } from "@/components/ui/feedback/alertPresentation";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
import { ATHLETE_PAGE } from "@/components/athlete/layout/athleteLayoutClasses";
import { cn } from "@/lib/utils";
import {
    ATHLETE_QUERY_ERROR_BACK,
    ATHLETE_QUERY_ERROR_RETRY,
} from "./athleteQueryErrorPresentation";

export interface AthleteQueryErrorStateProps {
    title: string;
    body: string;
    onRetry?: () => void;
    onBack?: () => void;
    backLabel?: string;
    /** CTA de recuperación cuando no hay reintento (p. ej. sesión no encontrada). */
    primaryLabel?: string;
    onPrimary?: () => void;
}

export const AthleteQueryErrorState: React.FC<AthleteQueryErrorStateProps> = ({
    title,
    body,
    onRetry,
    onBack,
    backLabel = ATHLETE_QUERY_ERROR_BACK,
    primaryLabel,
    onPrimary,
}) => {
    const showRetry = onRetry != null;
    const showPrimary = !showRetry && primaryLabel != null && onPrimary != null;

    return (
        <div className={cn(ATHLETE_PAGE, SCREEN_STATE_INLINE_CLASS)}>
            <ScreenStateCard
                title={title}
                body={body}
                role="alert"
                aria-live="assertive"
                actions={
                    <>
                        {showRetry ? (
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                className={ATHLETE_PRIMARY_CTA}
                                onClick={onRetry}
                            >
                                <RotateCcw className={ALERT_ACTION_ICON_CLASS} aria-hidden />
                                {ATHLETE_QUERY_ERROR_RETRY}
                            </Button>
                        ) : null}
                        {showPrimary ? (
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                className={ATHLETE_PRIMARY_CTA}
                                onClick={onPrimary}
                            >
                                {primaryLabel}
                            </Button>
                        ) : null}
                        {onBack != null ? (
                            <Button
                                type="button"
                                variant="ghost-primary"
                                size="sm"
                                className="min-h-touch-athlete w-full"
                                onClick={onBack}
                            >
                                <ArrowLeft className={ALERT_ACTION_ICON_CLASS} aria-hidden />
                                {backLabel}
                            </Button>
                        ) : null}
                    </>
                }
            />
        </div>
    );
};
