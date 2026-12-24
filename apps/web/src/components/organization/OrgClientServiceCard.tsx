/**
 * OrgClientServiceCard.tsx — Servicio del cliente en la empresa: pausar, reanudar, baja y vuelta.
 * Contexto: solo está en la ficha. De baja sube arriba, porque volver es lo único que se puede hacer.
 * Notas de mantenimiento: pausar y reanudar se confirman aquí. La baja y la vuelta abren su ventana
 * desde la página. El error de servicio se dice junto a los botones. Si el servicio cambia con la
 * ventana abierta, se cierra: nunca pasa de «Pausar» a «Reanudar» en las manos de quien confirma.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useState } from "react";
import type { ServiceStatus } from "@nexia/shared";
import {
    LEAVE_TITLE,
    LEFT_RECORD_TITLE,
    PAUSE_ACTION,
    PAUSE_CONFIRM_BODY,
    PAUSE_LOADING,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    RESUME_CONFIRM_BODY,
    RESUME_LOADING,
    SERVICE_ACTIVE_LABEL,
    SERVICE_LABEL,
    SERVICE_PAUSED_LABEL,
    actionTitle,
    pausedBody,
} from "@/components/clients/clientLeavePresentation";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
import { ORG_TRAINER_ACTION } from "./orgTrainerPresentation";
import { ORG_PORTAL_META, ORG_PORTAL_SECTION, ORG_PORTAL_SECTION_TITLE } from "./organizationPortalPresentation";

export interface OrgClientServiceCardProps {
    clientName: string;
    status: ServiceStatus;
    hasTrainer: boolean;
    pending: ServiceAction | null;
    error: string | null;
    onPause: () => void;
    onResume: () => void;
    onLeave: () => void;
    onReactivate: () => void;
}

export const OrgClientServiceCard: React.FC<OrgClientServiceCardProps> = ({
    clientName,
    status,
    hasTrainer,
    pending,
    error,
    onPause,
    onResume,
    onLeave,
    onReactivate,
}) => {
    const [confirming, setConfirming] = useState<Extract<ServiceAction, "pause" | "resume"> | null>(null);
    const busy = pending != null;
    const paused = status === "paused";
    const left = status === "left";
    const next = paused ? "resume" : "pause";
    if (confirming != null && (left || confirming !== next)) setConfirming(null);
    const toggle = paused ? RESUME_ACTION : PAUSE_ACTION;
    const running = pending === "pause" ? PAUSE_LOADING : pending === "resume" ? RESUME_LOADING : null;
    const now = left ? LEFT_RECORD_TITLE : paused ? SERVICE_PAUSED_LABEL : SERVICE_ACTIVE_LABEL;

    return (
        <section className={ORG_PORTAL_SECTION} aria-labelledby="org-client-service">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                    <h2 id="org-client-service" className={ORG_PORTAL_SECTION_TITLE}>
                        {SERVICE_LABEL}
                    </h2>
                    <p className={ORG_PORTAL_META}>{now}</p>
                    {paused ? <p className={ORG_PORTAL_META}>{pausedBody(hasTrainer)}</p> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                    {left ? (
                        <Button type="button" className={ORG_TRAINER_ACTION} onClick={onReactivate} disabled={busy}>
                            {REACTIVATE_TITLE}
                        </Button>
                    ) : (
                        <>
                            <Button
                                type="button"
                                variant="ghost-primary"
                                className={ORG_TRAINER_ACTION}
                                onClick={() => setConfirming(next)}
                                disabled={busy}
                                isLoading={running != null}
                            >
                                {running ?? toggle}
                            </Button>
                            <Button
                                type="button"
                                variant="outline-destructive"
                                className={ORG_TRAINER_ACTION}
                                onClick={onLeave}
                                disabled={busy}
                            >
                                {LEAVE_TITLE}
                            </Button>
                        </>
                    )}
                </div>
            </div>
            {error != null ? (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            ) : null}
            <NexiaPremiumConfirmModal
                isOpen={confirming != null}
                onClose={() => setConfirming(null)}
                onConfirm={() => {
                    setConfirming(null);
                    if (paused) onResume();
                    else onPause();
                }}
                title={actionTitle(toggle, clientName)}
                confirmLabel={toggle}
                confirmVariant="primary"
                description={paused ? RESUME_CONFIRM_BODY : PAUSE_CONFIRM_BODY}
            />
        </section>
    );
};
