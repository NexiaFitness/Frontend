/**
 * OrgArchiveGymModal.tsx — Archivar centro: aviso si hay clientes (C4.1) o confirmación (C4).
 */

import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/buttons/Button";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import { orgCompanyClientsFilteredPath } from "./orgCentersPresentation";
import {
    ORG_GYM_ARCHIVE_BLOCKED_CLIENTS_CTA,
    ORG_GYM_ARCHIVE_BLOCKED_OK,
    ORG_GYM_ARCHIVE_BLOCKED_TITLE,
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
    gymId: number | null;
    gymName: string;
    clientCount: number;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
}

export const OrgArchiveGymModal: React.FC<OrgArchiveGymModalProps> = ({
    open,
    mode,
    gymId,
    gymName,
    clientCount,
    sending,
    error,
    onClose,
    onConfirm,
}) => {
    if (mode === "blocked") {
        const clientsPath =
            gymId != null ? orgCompanyClientsFilteredPath({ centro: gymId }) : orgCompanyClientsFilteredPath({});
        return (
            <NexiaPremiumModal
                isOpen={open}
                onClose={onClose}
                title={ORG_GYM_ARCHIVE_BLOCKED_TITLE}
                description={<span className="font-medium text-foreground">{gymName}</span>}
                footer={
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost" onClick={onClose}>
                            {ORG_GYM_ARCHIVE_BLOCKED_OK}
                        </Button>
                        <Link
                            to={clientsPath}
                            className={buttonClass("primary", "md")}
                            onClick={onClose}
                        >
                            {ORG_GYM_ARCHIVE_BLOCKED_CLIENTS_CTA}
                        </Link>
                    </div>
                }
            >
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
                    <Button type="button" variant="ghost" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="button" variant="danger" onClick={onConfirm} isLoading={sending}>
                        {ORG_GYM_ARCHIVE_CONFIRM}
                    </Button>
                </div>
            }
        >
            {error ? <Alert variant="error" title={error} compact /> : null}
        </NexiaPremiumModal>
    );
};