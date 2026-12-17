/**
 * OrgArchiveGymModal.tsx — Confirmación premium para archivar un centro (C4).
 */

import React from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_GYM_ARCHIVE_BODY,
    ORG_GYM_ARCHIVE_CONFIRM,
    ORG_GYM_ARCHIVE_TITLE,
    ORG_INVITE_CANCEL,
} from "./organizationPortalPresentation";

export interface OrgArchiveGymModalProps {
    open: boolean;
    gymName: string;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: () => void;
}

export const OrgArchiveGymModal: React.FC<OrgArchiveGymModalProps> = ({
    open,
    gymName,
    sending,
    error,
    onClose,
    onConfirm,
}) => (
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