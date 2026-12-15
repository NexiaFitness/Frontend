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
    PAUSED_ZONE_BODY,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
    RESUME_ACTION,
    SERVICE_ZONE_TITLE,
    UNLINK_TITLE,
    UNLINK_ZONE_BODY,
} from "./clientLeavePresentation";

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
    const body = left
        ? REACTIVATE_BODY
        : paused
          ? PAUSED_ZONE_BODY
          : personal
            ? LEAVE_PERSONAL_BODY
            : UNLINK_ZONE_BODY;

    async function confirmReactivate() {
        if (await service.run("reactivate", client.id)) setReactivateOpen(false);
    }

    return (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
            <ClientLeaveHost notice={notice} />
            <h3 className="mb-2 text-lg font-semibold text-destructive">{SERVICE_ZONE_TITLE}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{body}</p>
            {service.error && !reactivateOpen ? (
                <p role="alert" className="mb-4 text-sm text-destructive">
                    {service.error}
                </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-3">
                {data?.can_pause ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        onClick={() => void service.run("pause", client.id)}
                        disabled={busy}
                        isLoading={service.pending === "pause"}
                    >
                        {PAUSE_ACTION}
                    </Button>
                ) : null}
                {data?.can_resume ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        onClick={() => void service.run("resume", client.id)}
                        disabled={busy}
                        isLoading={service.pending === "resume"}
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
