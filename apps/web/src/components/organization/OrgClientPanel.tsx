/**
 * OrgClientPanel.tsx — Resumen de un cliente sobre la lista: qué le pasa y quién lo lleva.
 * Contexto: desde aquí se asigna o reasigna, se cambia de centro y se va a la ficha. Pausar y dar
 * de baja solo están en la ficha.
 * Notas de mantenimiento: los datos son la fila del roster y, si existe, su motivo. El marco, la
 * cabecera y el pie son los de SidePanel. Se aparta mientras hay una ventana abierta desde él; al
 * volver, el foco está en el botón que la abrió.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import type { SupervisionQueueItem, SupervisionRosterRow } from "@nexia/shared";
import {
    pausedBody,
    REACTIVATE_TITLE,
    SERVICE_LABEL,
    SERVICE_PAUSED_LABEL,
} from "@/components/clients/clientLeavePresentation";
import { Badge } from "@/components/ui/Badge";
import { ClientAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/buttons/Button";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { SidePanel } from "@/components/ui/layout/SidePanel";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import { ORG_CLIENT_HISTORY_PANEL_LINK } from "./orgClientHistoryPresentation";
import { ORG_TRANSFER_TITLE } from "./orgClientTransferCopy";
import {
    adherenceLabel,
    lastSessionLabel,
    nextSessionLabel,
    personLabel,
    reasonLabel,
    severityTone,
} from "./orgSupervisionCopy";
import { ORG_TRAINER_ACTION } from "./orgTrainerPresentation";
import {
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NEXT_SESSION,
    ORG_COLUMN_SITE,
    ORG_COLUMN_TRAINER,
    ORG_NO_TRAINER,
    ORG_PANEL_MISSING,
    ORG_PANEL_SATISFACTION,
    ORG_PORTAL_META,
} from "./organizationPortalPresentation";

export interface OrgClientPanelProps {
    open: boolean;
    client: SupervisionRosterRow | null;
    reason: SupervisionQueueItem | null;
    missing: boolean;
    showSite: boolean;
    assignLabel: "Asignar" | "Reasignar";
    onAssign: () => void;
    /** Cambiar de centro. Sin ella no hay más de un centro. */
    onMove?: () => void;
    onReactivate?: () => void;
    onClose: () => void;
    clientDetailHref: (clientId: number) => string;
    today?: Date;
}

const BLOCK = "flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-surface/50 px-3.5 py-3";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-4 border-t border-border/60 py-3 first:border-t-0">
            <dt className={ORG_PORTAL_META}>{label}</dt>
            <dd className="text-right text-sm font-medium text-foreground">{children}</dd>
        </div>
    );
}

export const OrgClientPanel: React.FC<OrgClientPanelProps> = ({
    open,
    client: row,
    reason,
    missing,
    showSite,
    assignLabel,
    onAssign,
    onMove,
    onReactivate,
    onClose,
    clientDetailHref,
    today = new Date(),
}) => {
    const location = useLocation();
    const mainRef = useRef<HTMLButtonElement>(null);
    const moveRef = useRef<HTMLButtonElement>(null);
    const [opener, setOpener] = useState<typeof mainRef | null>(null);
    const openWindow = (button: typeof mainRef, action?: () => void) => {
        setOpener(button);
        action?.();
    };
    const close = () => {
        setOpener(null);
        onClose();
    };
    const client = missing ? null : row;
    if (client == null) {
        return (
            <SidePanel isOpen={open} onClose={close} ariaLabel={ORG_PANEL_MISSING} header={{ title: ORG_PANEL_MISSING }}>
                {null}
            </SidePanel>
        );
    }

    const name = personLabel(client.nombre, client.apellidos);
    const left = client.service_status === "left";
    const paused = client.service_status === "paused";
    const canMove = onMove != null && !left;
    const site = client.home_gym_name != null && (showSite || canMove) ? client.home_gym_name : null;

    return (
        <SidePanel
            isOpen={open}
            onClose={close}
            ariaLabel={name}
            initialFocusRef={opener ?? undefined}
            header={{
                title: name,
                subtitle: site ?? undefined,
                leading: (
                    <ClientAvatar
                        clientId={client.client_id}
                        nombre={client.nombre}
                        apellidos={client.apellidos}
                        size="lg"
                    />
                ),
            }}
            footer={
                <div className="flex flex-col gap-1">
                    <Button
                        ref={mainRef}
                        type="button"
                        className={`${ORG_TRAINER_ACTION} w-full`}
                        onClick={() => openWindow(mainRef, left ? onReactivate : onAssign)}
                    >
                        {left ? REACTIVATE_TITLE : assignLabel}
                    </Button>
                    <Link
                        to={clientDetailHref(client.client_id)}
                        state={returnToStateFromView(location)}
                        className={buttonClass("ghost-primary", "sm", `${ORG_TRAINER_ACTION} w-full`)}
                    >
                        {ORG_CLIENT_HISTORY_PANEL_LINK}
                    </Link>
                </div>
            }
        >
            <div className="flex flex-col gap-3">
                {reason != null ? (
                    <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(reason.severity)]} className="self-start">
                        {reasonLabel(reason.code)}
                    </Badge>
                ) : null}
                {paused ? (
                    <div className={BLOCK}>
                        <div>
                            <p className={ORG_PORTAL_META}>{SERVICE_LABEL}</p>
                            <p className="text-sm font-medium text-foreground">{SERVICE_PAUSED_LABEL}</p>
                            <p className={ORG_PORTAL_META}>{pausedBody(client.trainer_id != null)}</p>
                        </div>
                    </div>
                ) : null}
                <div className={BLOCK}>
                    <div className="min-w-0">
                        <p className={ORG_PORTAL_META}>{ORG_COLUMN_TRAINER}</p>
                        <p className="break-words text-sm font-medium text-foreground">
                            {client.trainer_id == null
                                ? ORG_NO_TRAINER
                                : personLabel(client.trainer_nombre ?? "", client.trainer_apellidos ?? "")}
                        </p>
                    </div>
                </div>
                {canMove ? (
                    <div className={BLOCK}>
                        <div className="min-w-0">
                            <p className={ORG_PORTAL_META}>{ORG_COLUMN_SITE}</p>
                            <p className="break-words text-sm font-medium text-foreground">{site ?? "—"}</p>
                        </div>
                        <Button
                            ref={moveRef}
                            type="button"
                            variant="ghost-primary"
                            className={ORG_TRAINER_ACTION}
                            onClick={() => openWindow(moveRef, onMove)}
                            aria-label={ORG_TRANSFER_TITLE}
                        >
                            Cambiar
                        </Button>
                    </div>
                ) : null}
                <dl>
                    <Fact label={ORG_COLUMN_ADHERENCE}>
                        {adherenceLabel(
                            client.adherence_status,
                            client.adherence_completed,
                            client.adherence_due,
                            client.adherence_ratio,
                        )}
                    </Fact>
                    <Fact label={ORG_COLUMN_LAST_SESSION}>{lastSessionLabel(client.last_completed_on, today)}</Fact>
                    <Fact label={ORG_COLUMN_NEXT_SESSION}>{nextSessionLabel(client.next_session_on, today)}</Fact>
                    {client.satisfaction_rating != null ? (
                        <Fact label={ORG_PANEL_SATISFACTION}>{`${client.satisfaction_rating} / 5`}</Fact>
                    ) : null}
                </dl>
            </div>
        </SidePanel>
    );
};
