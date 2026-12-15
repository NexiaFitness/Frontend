/**
 * OrgClientPanel.tsx — Resumen de un cliente sobre la lista.
 * Contexto: F1-P5b. La ficha es de lectura. F1-P4 añade Asignar o Reasignar.
 * Notas de mantenimiento: los datos son la fila del roster y, si existe, su motivo.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { SupervisionQueueItem, SupervisionRosterRow } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { LEAVE_TITLE, REACTIVATE_BODY, REACTIVATE_TITLE } from "@/components/clients/clientLeavePresentation";
import { Badge } from "@/components/ui/Badge";
import { SidePanel } from "@/components/ui/layout/SidePanel";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import {
    adherenceLabel,
    lastSessionLabel,
    nextSessionLabel,
    personLabel,
    reasonLabel,
    severityTone,
} from "./orgSupervisionCopy";
import {
    ORG_COLUMN_ADHERENCE,
    ORG_COLUMN_LAST_SESSION,
    ORG_COLUMN_NEXT_SESSION,
    ORG_COLUMN_TRAINER,
    ORG_NO_TRAINER,
    ORG_PANEL_CLOSE,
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
    onLeave?: () => void;
    onReactivate?: () => void;
    onClose: () => void;
    today?: Date;
}

export const OrgClientPanel: React.FC<OrgClientPanelProps> = ({
    open,
    client,
    reason,
    missing,
    showSite,
    assignLabel,
    onAssign,
    onLeave,
    onReactivate,
    onClose,
    today = new Date(),
}) => {
    const [confirmBack, setConfirmBack] = useState(false);
    const left = client?.service_status === "left";
    return (
    <SidePanel
        isOpen={open}
        onClose={onClose}
        ariaLabel={client == null ? ORG_PANEL_MISSING : personLabel(client.nombre, client.apellidos)}
    >
        <div className="flex h-full flex-col gap-4 p-5">
            {missing || client == null ? (
                <p className={ORG_PORTAL_META}>{ORG_PANEL_MISSING}</p>
            ) : (
                <>
                    <div>
                        <h2 className="text-lg font-medium">
                            <Link
                                to={`/dashboard/clients/${client.client_id}`}
                                className="underline-offset-2 hover:underline"
                            >
                                {personLabel(client.nombre, client.apellidos)}
                            </Link>
                        </h2>
                        {showSite && client.home_gym_name ? (
                            <p className={ORG_PORTAL_META}>{client.home_gym_name}</p>
                        ) : null}
                    </div>
                    {reason != null ? (
                        <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(reason.severity)]}>
                            {reasonLabel(reason.code)}
                        </Badge>
                    ) : null}
                    <dl className="space-y-3 text-sm">
                        {reason?.code === "NO_PRIMARY" ? null : (
                        <div>
                            <dt className={ORG_PORTAL_META}>{ORG_COLUMN_TRAINER}</dt>
                            <dd>
                                {client.trainer_id == null
                                    ? ORG_NO_TRAINER
                                    : personLabel(client.trainer_nombre ?? "", client.trainer_apellidos ?? "")}
                            </dd>
                        </div>
                        )}
                        <div>
                            <dt className={ORG_PORTAL_META}>{ORG_COLUMN_ADHERENCE}</dt>
                            <dd>
                                {adherenceLabel(
                                    client.adherence_status,
                                    client.adherence_completed,
                                    client.adherence_due,
                                    client.adherence_ratio,
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt className={ORG_PORTAL_META}>{ORG_COLUMN_LAST_SESSION}</dt>
                            <dd>{lastSessionLabel(client.last_completed_on, today)}</dd>
                        </div>
                        <div>
                            <dt className={ORG_PORTAL_META}>{ORG_COLUMN_NEXT_SESSION}</dt>
                            <dd>{nextSessionLabel(client.next_session_on, today)}</dd>
                        </div>
                        {client.satisfaction_rating != null ? (
                            <div>
                                <dt className={ORG_PORTAL_META}>{ORG_PANEL_SATISFACTION}</dt>
                                <dd>{`${client.satisfaction_rating} / 5`}</dd>
                            </div>
                        ) : null}
                    </dl>
                </>
            )}
            <div className="mt-auto flex items-center justify-between gap-3">
                <Button type="button" variant="ghost" onClick={onClose}>
                    {ORG_PANEL_CLOSE}
                </Button>
                {client == null ? null : left ? (
                    <Button type="button" onClick={() => setConfirmBack(true)}>
                        {REACTIVATE_TITLE}
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        {onLeave ? (
                            <Button type="button" variant="danger" onClick={onLeave}>
                                {LEAVE_TITLE}
                            </Button>
                        ) : null}
                        <Button type="button" onClick={onAssign}>
                            {assignLabel}
                        </Button>
                    </div>
                )}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={confirmBack}
                onClose={() => setConfirmBack(false)}
                onConfirm={() => {
                    setConfirmBack(false);
                    onReactivate?.();
                }}
                title={REACTIVATE_TITLE}
                confirmLabel={REACTIVATE_TITLE}
                description={REACTIVATE_BODY}
            />
        </div>
    </SidePanel>
    );
};
