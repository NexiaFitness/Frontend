/**
 * OrgCoachingOffer.tsx — La acción de entrenar en esta empresa.
 * Contexto: F1-P5b. En Inicio se puede dejar pasar. En Equipo solo se activa.
 * Notas de mantenimiento: en Equipo va bajo el título, alineada a la izquierda.
 * No comparte la fila del primario «Invitar al equipo».
 * @author Frontend Team
 * @since 2026-12-03
 */

import React from "react";
import { Button } from "@/components/ui/buttons/Button";
import {
    ORG_COACHING_LATER,
    ORG_COACHING_OFFER,
} from "./organizationPortalPresentation";

export const OrgCoachingOffer: React.FC<{
    busy: boolean;
    error: string | null;
    onStart: () => void;
    onDismiss?: () => void;
    align?: "start" | "center";
}> = ({ busy, error, onStart, onDismiss, align = "center" }) => (
    <div className={align === "start" ? "flex flex-col items-start gap-2" : "flex flex-col items-center gap-2"}>
        <div className={align === "start" ? "flex flex-wrap items-center gap-2" : "flex flex-wrap items-center justify-center gap-2"}>
            <Button type="button" variant="ghost-primary" size="sm" isLoading={busy} onClick={onStart}>
                {ORG_COACHING_OFFER}
            </Button>
            {onDismiss != null ? (
                <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onDismiss}>
                    {ORG_COACHING_LATER}
                </Button>
            ) : null}
        </div>
        {error != null ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
);
