/**
 * ClientServiceZone.tsx — Baja en Mi espacio y desvincular en empresa.
 * Sin datos de servicio se mantiene desvincular, que es lo que ya había.
 */

import React, { useState } from "react";
import { useSelector } from "react-redux";
import { getMutationErrorMessage, selectActiveOrgId } from "@nexia/shared";
import { useGetClientServiceQuery, useReactivateClientMutation } from "@nexia/shared/api/relationshipApi";
import type { RootState } from "@nexia/shared/store";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { ClientLeaveHost } from "./ClientLeaveHost";
import { DeleteClientModal } from "./modals/DeleteClientModal";
import {
    LEAVE_COMPANY_BODY,
    LEAVE_PERSONAL_BODY,
    LEAVE_TITLE,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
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
    const [unlinkOpen, setUnlinkOpen] = useState(false);
    const [reactivateOpen, setReactivateOpen] = useState(false);
    const [reactivateError, setReactivateError] = useState<string | null>(null);
    const [reactivate, reactivateState] = useReactivateClientMutation();
    const { data } = useGetClientServiceQuery(
        { orgId: orgId ?? 0, clientId: client.id },
        { skip: orgId == null },
    );
    const personal = data?.is_personal === true;
    const left = data?.service_status === "left";
    const canLeave = data?.can_leave === true;
    const name = `${client.nombre} ${client.apellidos}`.trim();

    async function confirmReactivate() {
        if (orgId == null) return;
        setReactivateError(null);
        try {
            await reactivate({
                orgId,
                clientId: client.id,
                requestId: crypto.randomUUID(),
            }).unwrap();
            setReactivateOpen(false);
        } catch (caught) {
            setReactivateError(getMutationErrorMessage(caught));
        }
    }

    return (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6">
            <ClientLeaveHost notice={notice} />
            <h3 className="mb-2 text-lg font-semibold text-destructive">{SERVICE_ZONE_TITLE}</h3>
            <p className="mb-4 text-sm text-muted-foreground">
                {personal ? LEAVE_PERSONAL_BODY : left ? LEAVE_COMPANY_BODY : UNLINK_ZONE_BODY}
            </p>
            <div className="flex flex-wrap justify-end gap-3">
                {!personal && !left ? (
                    <Button type="button" variant="danger" onClick={() => setUnlinkOpen(true)}>
                        {UNLINK_TITLE}
                    </Button>
                ) : null}
                {canLeave ? (
                    <Button
                        type="button"
                        variant="danger"
                        onClick={() => notice.open({ clientId: client.id, name, personal })}
                    >
                        {LEAVE_TITLE}
                    </Button>
                ) : null}
                {data?.can_reactivate ? (
                    <Button type="button" variant="ghost-primary" onClick={() => setReactivateOpen(true)}>
                        {REACTIVATE_TITLE}
                    </Button>
                ) : null}
            </div>
            <NexiaPremiumConfirmModal
                isOpen={reactivateOpen}
                onClose={() => {
                    if (reactivateState.isLoading) return;
                    setReactivateOpen(false);
                }}
                onConfirm={() => void confirmReactivate()}
                isLoading={reactivateState.isLoading}
                title={REACTIVATE_TITLE}
                confirmLabel={REACTIVATE_TITLE}
                description={`${name}. ${REACTIVATE_BODY}`}
                bodyContent={
                    reactivateError ? (
                        <p role="alert" className="text-sm text-destructive">
                            {reactivateError}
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
