/**
 * OrgClientCenterCard.tsx — En qué centro entrena este cliente, y cambiarlo.
 * Contexto: va debajo del entrenador en la ficha. Solo existe con más de un centro.
 * Notas de mantenimiento: la acción es auxiliar; la principal de la ficha es la del entrenador.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { ORG_TRANSFER_TITLE } from "./orgClientTransferCopy";
import { ORG_TRAINER_ACTION, ORG_TRAINER_LEGEND } from "./orgTrainerPresentation";
import { ORG_COLUMN_SITE, ORG_NO_SITE, ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

export interface OrgClientCenterCardProps {
    /** Nulo: no tiene centro. */
    centerName: string | null;
    onMove: () => void;
    disabled: boolean;
}

export const OrgClientCenterCard: React.FC<OrgClientCenterCardProps> = ({ centerName, onMove, disabled }) => (
    <section
        className={cn(ORG_PORTAL_SECTION, "flex-row items-center justify-between gap-3")}
        aria-labelledby="org-client-center"
    >
        <div className="flex min-w-0 flex-col gap-1">
            <h2 id="org-client-center" className={ORG_TRAINER_LEGEND}>
                {ORG_COLUMN_SITE}
            </h2>
            <p className="break-words text-sm font-medium text-foreground">{centerName ?? ORG_NO_SITE}</p>
        </div>
        <Button
            type="button"
            variant="ghost-primary"
            className={cn(ORG_TRAINER_ACTION, "shrink-0")}
            onClick={onMove}
            disabled={disabled}
        >
            {ORG_TRANSFER_TITLE}
        </Button>
    </section>
);
