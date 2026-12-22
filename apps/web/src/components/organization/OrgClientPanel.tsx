/**
 * OrgClientPanel.tsx — Resumen de un cliente sobre la lista.
 * Contexto: F1-P5b. La ficha es de lectura. F1-P4 añade Asignar o Reasignar.
 * Notas de mantenimiento: los datos son la fila del roster y, si existe, su motivo.
 * Pausar y Reanudar van junto a Dar de baja. El error de servicio se pinta aquí.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ORG_CLIENT_HISTORY_PANEL_LINK } from "./orgClientHistoryPresentation";
import { ORG_TRANSFER_TITLE } from "./orgClientTransferCopy";
import { ORG_COMPARE_ACTION } from "./orgComparePresentation";
import type { SupervisionQueueItem, SupervisionRosterRow } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import {
    LEAVE_TITLE,
    PAUSE_ACTION,
    PAUSE_CONFIRM_BODY,
    PAUSE_LOADING,
    pausedBody,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    RESUME_CONFIRM_BODY,
    RESUME_LOADING,
    SERVICE_LABEL,
    SERVICE_PAUSED_LABEL,
} from "@/components/clients/clientLeavePresentation";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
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
    /** Cambiar de centro. Sin ella no hay más de un centro. */
    onMove?: () => void;
    onLeave?: () => void;
    onReactivate?: () => void;
    onPause?: () => void;
    onResume?: () => void;
    servicePending?: ServiceAction | null;
    serviceError?: string | null;
    onClose: () => void;
    clientDetailHref: (clientId: number) => string;
    today?: Date;
}

function pauseToggleLabel(paused: boolean, pending: ServiceAction | null): string {
    if (pending === "pause") return PAUSE_LOADING;
    if (pending === "resume") return RESUME_LOADING;
    return paused ? RESUME_ACTION : PAUSE_ACTION;
}

export const OrgClientPanel: React.FC<OrgClientPanelProps> = ({
    open,
    client,
    reason,
    missing,
    showSite,
    assignLabel,
    onAssign,
    onMove,
    onLeave,
    onReactivate,
    onPause,
    onResume,
    servicePending = null,
    serviceError = null,
    onClose,
    clientDetailHref,
    today = new Date(),
}) => {
    const [confirmPause, setConfirmPause] = useState(false);
    const left = client?.service_status === "left";
    const paused = client?.service_status === "paused";
    const busy = servicePending != null;
    const pauseToggle = paused ? onResume : onPause;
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
                            {personLabel(client.nombre, client.apellidos)}
                        </h2>
                        <Link
                            to={clientDetailHref(client.client_id)}
                            className={`${ORG_PORTAL_META} underline-offset-2 hover:underline`}
                        >
                            {ORG_CLIENT_HISTORY_PANEL_LINK}
                        </Link>
                        <div className="flex flex-wrap items-center gap-x-3">
                            {client.home_gym_name && (showSite || onMove != null) ? (
                                <p className={ORG_PORTAL_META}>{client.home_gym_name}</p>
                            ) : null}
                            {onMove != null && !left ? (
                                <Button
                                    type="button"
                                    variant="ghost-primary"
                                    size="sm"
                                    className={ORG_COMPARE_ACTION}
                                    onClick={onMove}
                                    disabled={busy}
                                >
                                    {ORG_TRANSFER_TITLE}
                                </Button>
                            ) : null}
                        </div>
                    </div>
                    {reason != null ? (
                        <Badge variant={NEXIA_TONE_BADGE_VARIANT[severityTone(reason.severity)]}>
                            {reasonLabel(reason.code)}
                        </Badge>
                    ) : null}
                    <dl className="space-y-3 text-sm">
                        {paused ? (
                            <div>
                                <dt className={ORG_PORTAL_META}>{SERVICE_LABEL}</dt>
                                <dd className="font-medium">{SERVICE_PAUSED_LABEL}</dd>
                                <dd className={ORG_PORTAL_META}>{pausedBody(client.trainer_id != null)}</dd>
                            </div>
                        ) : null}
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
            {serviceError ? (
                <p role="alert" className="text-sm text-destructive">
                    {serviceError}
                </p>
            ) : null}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="ghost" onClick={onClose}>
                    {ORG_PANEL_CLOSE}
                </Button>
                {client == null ? null : left ? (
                    <Button
                        type="button"
                        onClick={onReactivate}
                        disabled={busy}
                    >
                        {REACTIVATE_TITLE}
                    </Button>
                ) : (
                    <div className="flex flex-wrap justify-end gap-2">
                        {pauseToggle ? (
                            <Button
                                type="button"
                                variant="ghost-primary"
                                onClick={() => setConfirmPause(true)}
                                disabled={busy}
                                isLoading={servicePending === "pause" || servicePending === "resume"}
                            >
                                {pauseToggleLabel(paused, servicePending)}
                            </Button>
                        ) : null}
                        {onLeave ? (
                            <Button type="button" variant="danger" onClick={onLeave} disabled={busy}>
                                {LEAVE_TITLE}
                            </Button>
                        ) : null}
                        <Button type="button" onClick={onAssign} disabled={busy}>
                            {assignLabel}
                        </Button>
                    </div>
                )}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={confirmPause}
                onClose={() => {
                    if (busy) return;
                    setConfirmPause(false);
                }}
                onConfirm={() => {
                    pauseToggle?.();
                    setConfirmPause(false);
                }}
                title={paused ? RESUME_ACTION : PAUSE_ACTION}
                confirmLabel={paused ? RESUME_ACTION : PAUSE_ACTION}
                confirmVariant="primary"
                description={paused ? RESUME_CONFIRM_BODY : PAUSE_CONFIRM_BODY}
            />
        </div>
    </SidePanel>
    );
};
