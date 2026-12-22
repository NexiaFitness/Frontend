/**
 * ReactivateClientFlow.tsx — Volver a dar de alta, sin mover a nadie en silencio.
 * Contexto: si el centro y el entrenador que tenía siguen valiendo, es un clic. Si no, se eligen
 * en el mismo paso; quien no puede elegir lo pide a un encargado.
 * Notas de mantenimiento: se monta solo mientras está abierto. El servidor decide el caso (placement).
 * @author Frontend Team
 * @since 9.1.0
 */

import React from "react";
import { useGetClientServiceQuery } from "@nexia/shared/api/relationshipApi";
import { OrgClientTransferModal } from "@/components/organization/OrgClientTransferModal";
import { ORG_REACTIVATE_ASK } from "@/components/organization/orgClientTransferCopy";
import { Button } from "@/components/ui/buttons";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaPremiumConfirmModal, NexiaPremiumModal } from "@/components/ui/modals";
import { useClientServiceChange } from "@/hooks/clients/useClientServiceChange";
import { REACTIVATE_BODY, REACTIVATE_CLOSE, REACTIVATE_READING, REACTIVATE_TITLE } from "./clientLeavePresentation";

interface ReactivateClientFlowProps {
    orgId: number;
    client: { id: number; name: string };
    onClose: () => void;
}

export const ReactivateClientFlow: React.FC<ReactivateClientFlowProps> = ({ orgId, client, onClose }) => {
    const service = useClientServiceChange(orgId);
    const { data, isFetching, isError, error, refetch } = useGetClientServiceQuery(
        { orgId, clientId: client.id },
        { refetchOnMountOrArgChange: true },
    );
    const busy = service.pending != null;

    if (isError || isFetching || data == null || data.placement === "ask_manager") {
        return (
            <NexiaPremiumModal
                isOpen
                onClose={onClose}
                title={REACTIVATE_TITLE}
                description={client.name}
                footer={
                    <Button type="button" variant="ghost" onClick={onClose}>
                        {REACTIVATE_CLOSE}
                    </Button>
                }
            >
                {isError ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={() => void refetch()} />
                ) : (
                    <p className="text-sm text-muted-foreground" role="status">
                        {isFetching || data == null ? REACTIVATE_READING : ORG_REACTIVATE_ASK}
                    </p>
                )}
            </NexiaPremiumModal>
        );
    }

    if (data.placement === "choose") {
        return (
            <OrgClientTransferModal
                kind="reactivate"
                people={[
                    {
                        clientId: client.id,
                        name: client.name,
                        gymId: data.home_gym_id,
                        trainerId: data.previous_trainer_id,
                        trainerName: null,
                    },
                ]}
                onClose={onClose}
            />
        );
    }

    const confirm = async () => {
        if (await service.run("reactivate", client.id)) onClose();
    };

    return (
        <NexiaPremiumConfirmModal
            isOpen
            onClose={() => {
                if (!busy) onClose();
            }}
            onConfirm={() => void confirm()}
            isLoading={busy}
            title={REACTIVATE_TITLE}
            confirmLabel={REACTIVATE_TITLE}
            description={`${client.name}. ${REACTIVATE_BODY}`}
            bodyContent={
                service.error ? (
                    <p role="alert" className="text-sm text-destructive">
                        {service.error}
                    </p>
                ) : null
            }
        />
    );
};
