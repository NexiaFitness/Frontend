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
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import { REACTIVATE_CLOSE, REACTIVATE_READING, REACTIVATE_TITLE, actionTitle } from "./clientLeavePresentation";
import { ReactivateConfirm } from "./ReactivateConfirm";

interface ReactivateClientFlowProps {
    orgId: number;
    client: { id: number; name: string };
    onClose: () => void;
}

export const ReactivateClientFlow: React.FC<ReactivateClientFlowProps> = ({ orgId, client, onClose }) => {
    const { data, isFetching, isError, error, refetch } = useGetClientServiceQuery(
        { orgId, clientId: client.id },
        { refetchOnMountOrArgChange: true },
    );

    if (isError || isFetching || data == null || data.placement === "ask_manager") {
        return (
            <NexiaPremiumModal
                isOpen
                onClose={onClose}
                title={actionTitle(REACTIVATE_TITLE, client.name)}
                footer={
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost-primary" onClick={onClose}>
                            {REACTIVATE_CLOSE}
                        </Button>
                    </div>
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

    return (
        <ReactivateConfirm
            orgId={orgId}
            client={client}
            previousTrainerId={data.previous_trainer_id}
            personal={data.is_personal}
            onClose={onClose}
        />
    );
};
