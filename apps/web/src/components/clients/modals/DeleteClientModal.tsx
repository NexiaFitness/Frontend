/**
 * DeleteClientModal.tsx — Confirmación desvincular cliente (NexiaPremiumConfirmModal).
 * Avisa de las citas que quedan sin entrenador. Si no se puede desvincular, lo dice aquí.
 */

import React, { useState } from "react";
import { useSelector } from "react-redux";

import { getMutationErrorMessage, selectActiveOrgId } from "@nexia/shared";

import { useUnlinkClientMutation, useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { Client } from "@nexia/shared/types/client";
import type { RootState } from "@nexia/shared/store";

import { APPOINTMENTS_FAILED, releasedTitle, unlinkedBody } from "@/components/organization/appointmentHandoverCopy";
import { Alert, useToast } from "@/components/ui/feedback";
import {
    NexiaPremiumConfirmModal,
    NEXIA_PREMIUM_CONFIRM_AUXILIARY_CLASS,
    NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS,
} from "@/components/ui/modals";
import { useForgetUnlinkedClient } from "@/hooks/clients/useForgetUnlinkedClient";
import { useAppointmentsAhead } from "@/hooks/organization/useAppointmentsAhead";
import {
    UNLINK_BODY,
    UNLINK_CONFIRM,
    UNLINK_RECOVERY_HINT,
    UNLINK_TITLE,
    unlinkedLabel,
} from "../clientLeavePresentation";

interface DeleteClientModalProps {
    isOpen: boolean;
    onClose: () => void;
    client: Client | null;
    onDeleteSuccess?: () => void;
}

export const DeleteClientModal: React.FC<DeleteClientModalProps> = ({
    isOpen,
    onClose,
    client,
    onDeleteSuccess,
}) => {
    const { user } = useSelector((state: RootState) => state.auth);
    const { data: trainerProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: user?.role !== "trainer",
    });
    const [unlinkClient, { isLoading }] = useUnlinkClientMutation();
    const forget = useForgetUnlinkedClient();
    const { showSuccess } = useToast();
    const [error, setError] = useState<string | null>(null);
    const orgId = useSelector(selectActiveOrgId);
    const ahead = useAppointmentsAhead(orgId, client == null ? [] : [client.id], isOpen);

    const handleUnlink = async () => {
        if (!client || !trainerProfile) return;
        setError(null);
        try {
            await unlinkClient({ trainerId: trainerProfile.id, clientId: client.id }).unwrap();
            forget(client.id);
            showSuccess(unlinkedLabel(`${client.nombre} ${client.apellidos}`));
            onDeleteSuccess?.();
            onClose();
        } catch (caught) {
            setError(getMutationErrorMessage(caught));
        }
    };

    if (!client) return null;

    const clientName = `${client.nombre} ${client.apellidos}`;

    return (
        <NexiaPremiumConfirmModal
            isOpen={isOpen}
            onClose={() => {
                setError(null);
                onClose();
            }}
            onConfirm={handleUnlink}
            isLoading={isLoading}
            loadingConfirmLabel="Desvinculando…"
            title={UNLINK_TITLE}
            description={
                <>
                    <span className={NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS}>{clientName}</span>
                </>
            }
            bodyContent={
                <div className="space-y-3">
                    {error != null ? <Alert variant="error" compact title={error} /> : null}
                    {ahead.items.length > 0 ? (
                        <Alert
                            variant="warning"
                            compact
                            title={releasedTitle(ahead.items.length, 1)}
                            description={unlinkedBody(ahead.items.length)}
                        />
                    ) : null}
                    {ahead.failed ? <Alert variant="warning" compact title={APPOINTMENTS_FAILED} /> : null}
                    <p className={NEXIA_PREMIUM_CONFIRM_AUXILIARY_CLASS}>{UNLINK_BODY}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        {UNLINK_RECOVERY_HINT}
                    </p>
                </div>
            }
            confirmLabel={UNLINK_CONFIRM}
        />
    );
};
