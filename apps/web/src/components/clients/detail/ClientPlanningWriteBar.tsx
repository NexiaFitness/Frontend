/**
 * ClientPlanningWriteBar.tsx — Barra de escritura del plan en la ficha.
 *
 * Contexto: Editar, eliminar y convertir en plantilla. En una ficha de solo
 * lectura (cliente de baja o vista supervisada) no se pinta.
 *
 * @author Frontend Team
 * @since v6.3.2
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { useClientViewScope } from "./clientViewScope";
import {
    CLIENT_PLANNING_FOOTER_ACTIONS,
    CLIENT_PLANNING_FOOTER_BTN,
    CLIENT_PLANNING_FOOTER_PRIMARY,
    CLIENT_PLANNING_FOOTER_ROW,
    CLIENT_PLANNING_FOOTER_SECONDARY,
} from "./clientPlanningPresentation";

interface ClientPlanningWriteBarProps {
    showConvert: boolean;
    onConvert: () => void;
    onDelete: () => void;
    onEdit: () => void;
}

export const ClientPlanningWriteBar: React.FC<ClientPlanningWriteBarProps> = ({
    showConvert,
    onConvert,
    onDelete,
    onEdit,
}) => {
    const { readOnly } = useClientViewScope();
    if (readOnly) return null;

    return (
        <DashboardFixedFooter>
            <div className={CLIENT_PLANNING_FOOTER_ROW}>
                <div className="md:shrink-0">
                    {showConvert ? (
                        <Button
                            type="button"
                            variant="outline-primary"
                            size="sm"
                            className={CLIENT_PLANNING_FOOTER_SECONDARY}
                            onClick={onConvert}
                            data-testid="client-planning-convert-template"
                        >
                            Convertir en plantilla
                        </Button>
                    ) : null}
                </div>
                <div className={CLIENT_PLANNING_FOOTER_ACTIONS}>
                    <Button
                        type="button"
                        variant="outline-destructive"
                        size="sm"
                        className={CLIENT_PLANNING_FOOTER_BTN}
                        onClick={onDelete}
                    >
                        Eliminar plan
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className={CLIENT_PLANNING_FOOTER_PRIMARY}
                        onClick={onEdit}
                        data-testid="client-planning-edit-plan"
                    >
                        Editar plan
                    </Button>
                </div>
            </div>
        </DashboardFixedFooter>
    );
};
