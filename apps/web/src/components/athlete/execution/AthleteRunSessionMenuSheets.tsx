/**
 * AthleteRunSessionMenuSheets.tsx — Menú ⋯ y confirmación de terminar en /run.
 * Extraído de AthleteSessionRunPage para no hacer crecer un archivo ya en el límite.
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";

export interface AthleteRunSessionMenuSheetsProps {
    menuOpen: boolean;
    terminateConfirmOpen: boolean;
    pendingStepCount: number;
    isFinishing: boolean;
    terminateSubtitleId: string;
    terminateBodyId: string;
    terminateDescribedBy: string;
    onCloseMenu: () => void;
    onSwitchToManualLog: () => void;
    onRequestTerminate: () => void;
    onCloseTerminate: () => void;
    onConfirmTerminate: () => void;
}

export const AthleteRunSessionMenuSheets: React.FC<AthleteRunSessionMenuSheetsProps> = ({
    menuOpen,
    terminateConfirmOpen,
    pendingStepCount,
    isFinishing,
    terminateSubtitleId,
    terminateBodyId,
    terminateDescribedBy,
    onCloseMenu,
    onSwitchToManualLog,
    onRequestTerminate,
    onCloseTerminate,
    onConfirmTerminate,
}) => {
    return (
        <>
            <BottomSheet isOpen={menuOpen} onClose={onCloseMenu} title="Opciones de sesión">
                <div className="flex flex-col gap-2 px-1 pb-2">
                    <Button
                        variant="ghost-primary"
                        className="min-h-touch-athlete w-full justify-start"
                        onClick={onSwitchToManualLog}
                    >
                        Pasar a registro manual
                    </Button>
                    <Button
                        variant="outline-destructive"
                        className="min-h-touch-athlete w-full justify-start"
                        onClick={onRequestTerminate}
                    >
                        Terminar sesión
                    </Button>
                </div>
            </BottomSheet>

            <BottomSheet
                isOpen={terminateConfirmOpen}
                onClose={onCloseTerminate}
                title="¿Terminar igualmente?"
                subtitleId={terminateSubtitleId}
                subtitle={
                    pendingStepCount === 1
                        ? "Queda 1 paso sin registrar en esta sesión."
                        : `Quedan ${pendingStepCount} pasos sin registrar en esta sesión.`
                }
                footer={
                    <div className="flex flex-col gap-2">
                        <Button
                            variant="primary"
                            className={ATHLETE_PRIMARY_CTA}
                            disabled={isFinishing}
                            aria-describedby={terminateDescribedBy}
                            onClick={onConfirmTerminate}
                        >
                            {isFinishing ? "Finalizando…" : "Terminar e ir al feedback"}
                        </Button>
                        <Button
                            variant="ghost-primary"
                            className="min-h-touch-athlete w-full"
                            onClick={onCloseTerminate}
                        >
                            Seguir entrenando
                        </Button>
                    </div>
                }
            >
                <p id={terminateBodyId} className="px-1 text-sm text-muted-foreground">
                    Podrás completar lo pendiente desde la vista de la sesión en modo registrar.
                </p>
            </BottomSheet>
        </>
    );
};
