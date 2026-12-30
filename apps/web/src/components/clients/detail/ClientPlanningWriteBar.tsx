/**
 * ClientPlanningWriteBar.tsx — Barra de escritura del plan en la ficha.
 *
 * Contexto: Editar, eliminar y convertir en plantilla. En una ficha de solo
 * lectura (cliente de baja o vista supervisada) no se pinta.
 * Notas de mantenimiento: en móvil la barra es una fila (Editar plan y Más opciones) para no
 * tapar el plan; convertir y eliminar van en la hoja. La hoja se cierra antes de abrir la
 * ventana de confirmación: nunca hay dos capas.
 *
 * @author Frontend Team
 * @since v6.3.2
 */

import React, { useState } from "react";
import { LayoutTemplate, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import {
    APP_MORE_SHEET_LINK,
    APP_MORE_SHEET_LIST,
} from "@/components/layout/appMobileShellPresentation";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { useClientViewScope } from "./clientViewScope";
import {
    CLIENT_PLANNING_FOOTER_ACTIONS,
    CLIENT_PLANNING_FOOTER_BTN,
    CLIENT_PLANNING_FOOTER_MOBILE_MORE,
    CLIENT_PLANNING_FOOTER_MOBILE_PRIMARY,
    CLIENT_PLANNING_FOOTER_MOBILE_ROW,
    CLIENT_PLANNING_FOOTER_PRIMARY,
    CLIENT_PLANNING_FOOTER_ROW,
    CLIENT_PLANNING_FOOTER_SECONDARY,
    CLIENT_PLANNING_SHEET_DESTRUCTIVE,
} from "./clientPlanningPresentation";

interface ClientPlanningWriteBarProps {
    showConvert: boolean;
    onConvert: () => void;
    onDelete: () => void;
    onEdit: () => void;
}

const ClientPlanningMobileActions: React.FC<ClientPlanningWriteBarProps> = ({
    showConvert,
    onConvert,
    onDelete,
    onEdit,
}) => {
    const [sheetOpen, setSheetOpen] = useState(false);
    const closeThen = (action: () => void) => () => {
        setSheetOpen(false);
        action();
    };

    return (
        <>
            <DashboardFixedFooter>
                <div className={CLIENT_PLANNING_FOOTER_MOBILE_ROW}>
                    <Button
                        type="button"
                        variant="outline-primary"
                        size="sm"
                        className={CLIENT_PLANNING_FOOTER_MOBILE_MORE}
                        aria-haspopup="dialog"
                        aria-expanded={sheetOpen}
                        onClick={() => setSheetOpen(true)}
                    >
                        Más opciones
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className={CLIENT_PLANNING_FOOTER_MOBILE_PRIMARY}
                        onClick={onEdit}
                        data-testid="client-planning-edit-plan"
                    >
                        Editar plan
                    </Button>
                </div>
            </DashboardFixedFooter>
            <BottomSheet isOpen={sheetOpen} onClose={() => setSheetOpen(false)} title="Opciones del plan">
                <div className={APP_MORE_SHEET_LIST}>
                    {showConvert ? (
                        <button
                            type="button"
                            className={APP_MORE_SHEET_LINK}
                            onClick={closeThen(onConvert)}
                            data-testid="client-planning-convert-template"
                        >
                            <LayoutTemplate className="size-5 shrink-0" aria-hidden />
                            <span>Convertir en plantilla</span>
                        </button>
                    ) : null}
                    <button
                        type="button"
                        className={cn(APP_MORE_SHEET_LINK, CLIENT_PLANNING_SHEET_DESTRUCTIVE)}
                        onClick={closeThen(onDelete)}
                    >
                        <Trash2 className="size-5 shrink-0" aria-hidden />
                        <span>Eliminar plan</span>
                    </button>
                </div>
            </BottomSheet>
        </>
    );
};

export const ClientPlanningWriteBar: React.FC<ClientPlanningWriteBarProps> = ({
    showConvert,
    onConvert,
    onDelete,
    onEdit,
}) => {
    const { readOnly } = useClientViewScope();
    const isMd = useMediaQuery("(min-width: 768px)");
    if (readOnly) return null;
    if (!isMd) {
        return (
            <ClientPlanningMobileActions
                showConvert={showConvert}
                onConvert={onConvert}
                onDelete={onDelete}
                onEdit={onEdit}
            />
        );
    }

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
