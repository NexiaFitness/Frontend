/**
 * OrgArchiveGymModal.tsx — Archivar centro: pasar antes a sus clientes (C4.1) o confirmar (C4).
 * Notas de mantenimiento: mover abre OrgClientTransferModal en su lugar; nunca hay dos modales.
 */

import React from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import { moveAllLabel } from "./orgClientTransferCopy";
import {
    type OrgGymArchiveModalMode,
    orgGymArchiveBlockedBody,
} from "./orgGymArchivePresentation";
import {
    ORG_GYM_ARCHIVE_BODY,
    ORG_GYM_ARCHIVE_CONFIRM,
    ORG_GYM_ARCHIVE_TITLE,
    ORG_INVITE_CANCEL,
} from "./organizationPortalPresentation";

export interface OrgArchiveGymModalProps {
    open: boolean;
    mode: OrgGymArchiveModalMode;
    gymName: string;
    clientCount: number;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
    /** Se están leyendo los clientes del centro. */
    readingClients: boolean;
    onMoveClients: () => void;
}

export const OrgArchiveGymModal: React.FC<OrgArchiveGymModalProps> = ({
    open,
    mode,
    gymName,
    clientCount,
    sending,
    error,
    onClose,
    onConfirm,
    readingClients,
    onMoveClients,
}) => {
    if (mode === "blocked") {
        return (
            <NexiaPremiumModal
                isOpen={open}
                onClose={onClose}
                title={ORG_GYM_ARCHIVE_TITLE}
                description={<span className="font-medium text-foreground">{gymName}</span>}
                footer={
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost-primary" onClick={onClose}>
                            {ORG_INVITE_CANCEL}
                        </Button>
                        <Button type="button" onClick={onMoveClients} isLoading={readingClients}>
                            {moveAllLabel(clientCount)}
                        </Button>
                    </div>
                }
            >
                {error ? <Alert variant="error" title={error} compact /> : null}
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {orgGymArchiveBlockedBody(clientCount)}
                </p>
            </NexiaPremiumModal>
        );
    }

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={ORG_GYM_ARCHIVE_TITLE}
            description={
                <>
                    <span className="font-medium text-foreground">{gymName}</span>
                    {" · "}
                    {ORG_GYM_ARCHIVE_BODY}
                </>
            }
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="button" variant="outline-destructive" onClick={onConfirm} isLoading={sending}>
                        {ORG_GYM_ARCHIVE_CONFIRM}
                    </Button>
                </div>
            }
        >
            {error ? <Alert variant="error" title={error} compact /> : null}
        </NexiaPremiumModal>
    );
};
