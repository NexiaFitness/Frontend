/**
 * ClientServiceZone.tsx — Baja, pausa y desvincular desde la ficha del entrenador.
 * Sin datos de servicio se mantiene desvincular, que es lo que ya había.
 * Pausar y Reanudar solo aparecen si el servidor los permite (can_pause, can_resume).
 */

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { selectActiveOrgId } from "@nexia/shared";
import { useGetClientServiceQuery } from "@nexia/shared/api/relationshipApi";
import type { RootState } from "@nexia/shared/store";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { useClientServiceChange } from "@/hooks/clients/useClientServiceChange";
import { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { ClientLeaveHost } from "./ClientLeaveHost";
import { DeleteClientModal } from "./modals/DeleteClientModal";
import {
    LEAVE_PERSONAL_BODY,
    LEAVE_TITLE,
    PAUSE_ACTION,
    PAUSE_CONFIRM_BODY,
    PAUSED_ZONE_BODY,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    RESUME_CONFIRM_BODY,
    SERVICE_ZONE_COMPANY_BODY,
    SERVICE_ZONE_COMPANY_UNLINK,
    SERVICE_ZONE_TITLE,
    UNLINK_RECOVERY_HINT,
    UNLINK_TITLE,
} from "./clientLeavePresentation";
import {
    CLIENT_SERVICE_ZONE_ACTIONS,
    CLIENT_SERVICE_ZONE_BODY_LINE,
    CLIENT_SERVICE_ZONE_BODY_STACK,
    CLIENT_SERVICE_ZONE_RECOVERY_LINE,
    CLIENT_SERVICE_ZONE_SHELL,
    CLIENT_SERVICE_ZONE_TITLE_CLASS,
} from "./clientServiceZonePresentation";

interface ClientServiceZoneProps {
    client: Client;
    onUnlink: () => void;
}

export const ClientServiceZone: React.FC<ClientServiceZoneProps> = ({ client, onUnlink }) => {
    const orgId = useSelector((state: RootState) => selectActiveOrgId(state));
    const notice = useLeaveNotice(orgId);
    const service = useClientServiceChange(orgId);
    const [unlinkOpen, setUnlinkOpen] = useState(false);
    const [reactivateOpen, setReactivateOpen] = useState(false);
    const [pauseOpen, setPauseOpen] = useState(false);
    const [resumeOpen, setResumeOpen] = useState(false);
    const { data } = useGetClientServiceQuery(
        { orgId: orgId ?? 0, clientId: client.id },
        { skip: orgId == null },
    );
    const personal = data?.is_personal === true;
    const left = data?.service_status === "left";
    const paused = data?.service_status === "paused";
    const canLeave = data?.can_leave === true;
    const busy = service.pending != null;
    const name = `${client.nombre} ${client.apellidos}`.trim();
    function renderBody() {
        if (left) {
            return <p className={CLIENT_SERVICE_ZONE_BODY_LINE}>{REACTIVATE_BODY}</p>;
        }
        if (paused) {
            return <p className={CLIENT_SERVICE_ZONE_BODY_LINE}>{PAUSED_ZONE_BODY}</p>;
        }
        if (personal) {
            return <p className={CLIENT_SERVICE_ZONE_BODY_LINE}>{LEAVE_PERSONAL_BODY}</p>;
        }
        return (
            <>
                <p className={CLIENT_SERVICE_ZONE_BODY_LINE}>{SERVICE_ZONE_COMPANY_BODY}</p>
                <p className={CLIENT_SERVICE_ZONE_BODY_LINE}>{SERVICE_ZONE_COMPANY_UNLINK}</p>
                <p className={CLIENT_SERVICE_ZONE_RECOVERY_LINE}>{UNLINK_RECOVERY_HINT}</p>
            </>
        );
    }

    async function confirmReactivate() {
        if (await service.run("reactivate", client.id)) setReactivateOpen(false);
    }

    async function confirmPause() {
        if (await service.run("pause", client.id)) setPauseOpen(false);
    }

    async function confirmResume() {
        if (await service.run("resume", client.id)) setResumeOpen(false);
    }

    return (
        <div className={CLIENT_SERVICE_ZONE_SHELL}>
            <ClientLeaveHost notice={notice} />
            <h3 className={CLIENT_SERVICE_ZONE_TITLE_CLASS}>{SERVICE_ZONE_TITLE}</h3>
            <div className={CLIENT_SERVICE_ZONE_BODY_STACK}>{renderBody()}</div>
            {service.error && !reactivateOpen && !pauseOpen && !resumeOpen ? (
                <p role="alert" className="mb-4 text-sm text-destructive">
                    {service.error}
                </p>
            ) : null}
            <div className={CLIENT_SERVICE_ZONE_ACTIONS}>
                {data?.can_pause ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        onClick={() => {
                            service.clearError();
                            setPauseOpen(true);
                        }}
                        disabled={busy}
                    >
                        {PAUSE_ACTION}
                    </Button>
                ) : null}
                {data?.can_resume ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        onClick={() => {
                            service.clearError();
                            setResumeOpen(true);
                        }}
                        disabled={busy}
                    >
                        {RESUME_ACTION}
                    </Button>
                ) : null}
                {!personal && !left ? (
                    <Button type="button" variant="danger" onClick={() => setUnlinkOpen(true)} disabled={busy}>
                        {UNLINK_TITLE}
                    </Button>
                ) : null}
                {canLeave ? (
                    <Button
                        type="button"
                        variant="danger"
                        disabled={busy}
                        onClick={() => notice.open({ clientId: client.id, name, personal })}
                    >
                        {LEAVE_TITLE}
                    </Button>
                ) : null}
                {data?.can_reactivate ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        onClick={() => {
                            service.clearError();
                            setReactivateOpen(true);
                        }}
                    >
                        {REACTIVATE_TITLE}
                    </Button>
                ) : null}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={pauseOpen}
                onClose={() => {
                    if (service.pending === "pause") return;
                    setPauseOpen(false);
                }}
                onConfirm={() => void confirmPause()}
                isLoading={service.pending === "pause"}
                title={PAUSE_ACTION}
                confirmLabel={PAUSE_ACTION}
                confirmVariant="primary"
                description={`${name}. ${PAUSE_CONFIRM_BODY}`}
                bodyContent={
                    service.error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {service.error}
                        </p>
                    ) : null
                }
            />
            <NexiaPremiumConfirmModal
                isOpen={resumeOpen}
                onClose={() => {
                    if (service.pending === "resume") return;
                    setResumeOpen(false);
                }}
                onConfirm={() => void confirmResume()}
                isLoading={service.pending === "resume"}
                title={RESUME_ACTION}
                confirmLabel={RESUME_ACTION}
                confirmVariant="primary"
                description={`${name}. ${RESUME_CONFIRM_BODY}`}
                bodyContent={
                    service.error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {service.error}
                        </p>
                    ) : null
                }
            />
            <NexiaPremiumConfirmModal
                isOpen={reactivateOpen}
                onClose={() => {
                    if (service.pending === "reactivate") return;
                    setReactivateOpen(false);
                }}
                onConfirm={() => void confirmReactivate()}
                isLoading={service.pending === "reactivate"}
                title={REACTIVATE_TITLE}
                confirmLabel={REACTIVATE_TITLE}
                description={`${name}. ${REACTIVATE_BODY}`}
                bodyContent={
                    service.error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {service.error}
                        </p>
                    ) : null
                }
            />
            <DeleteClientModal
                isOpen={unlinkOpen}
                onClose={() => setUnlinkOpen(false)}
                client={client}
                onDeleteSuccess={onUnlink}
            />
        </div>
    );
};
