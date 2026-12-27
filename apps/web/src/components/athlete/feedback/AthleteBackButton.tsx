/**
 * AthleteBackButton.tsx — Volver de flujo en el portal atleta.
 * Contexto: 05_ACTION_HIERARCHY — Volver es ghost-primary, nunca secondary ni ghost gris.
 * Touch 48 px (DESIGN_MOBILE_FIRST_ATLETA). Cabeceras de página siguen ATHLETE_BACK_LINK.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/buttons";
import { ALERT_ACTION_ICON_CLASS } from "@/components/ui/feedback/alertPresentation";
import { ATHLETE_QUERY_ERROR_BACK } from "./athleteQueryErrorPresentation";

export interface AthleteBackButtonProps {
    onClick: () => void;
    label?: string;
    className?: string;
}

export const AthleteBackButton: React.FC<AthleteBackButtonProps> = ({
    onClick,
    label = ATHLETE_QUERY_ERROR_BACK,
    className = "min-h-touch-athlete w-full",
}) => (
    <Button
        type="button"
        variant="ghost-primary"
        size="sm"
        className={className}
        onClick={onClick}
    >
        <ArrowLeft className={ALERT_ACTION_ICON_CLASS} aria-hidden />
        {label}
    </Button>
);
