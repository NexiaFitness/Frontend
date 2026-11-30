/**
 * AdminRemoveMemberModal.tsx — Motivo para quitar un puesto de empresa.
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { Textarea } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import {
    NEXIA_PREMIUM_MODAL_CONFIRM_ACTIONS_CLASS,
    NEXIA_PREMIUM_MODAL_FOOTER_ROW_CLASS,
} from "@/components/ui/modals";
import { ADMIN_USERS_COPY, ADMIN_USERS_MODAL_FIELD } from "@/components/admin/users/adminUsersPresentation";
import { ADMIN_ORGS_COPY } from "./adminOrganizationsPresentation";

export interface AdminRemoveMemberModalProps {
    isOpen: boolean;
    memberLabel: string;
    reason: string;
    onReasonChange: (value: string) => void;
    reasonError?: string;
    formError?: string;
    canSubmit: boolean;
    isLoading: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export const AdminRemoveMemberModal: React.FC<AdminRemoveMemberModalProps> = ({
    isOpen,
    memberLabel,
    reason,
    onReasonChange,
    reasonError,
    formError,
    canSubmit,
    isLoading,
    onClose,
    onConfirm,
}) => {
    return (
        <NexiaPremiumModal
            isOpen={isOpen}
            onClose={onClose}
            title={ADMIN_ORGS_COPY.removeMember}
            description={`${ADMIN_ORGS_COPY.removeMemberBody} ${memberLabel}.`}
            maxWidth="lg"
            isLoading={isLoading}
            data-testid="admin-org-remove-member-modal"
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FOOTER_ROW_CLASS}>
                    <div className={NEXIA_PREMIUM_MODAL_CONFIRM_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost-primary" onClick={onClose} disabled={isLoading}>
                            {ADMIN_USERS_COPY.cancel}
                        </Button>
                        <Button
                            type="button"
                            variant="outline-destructive"
                            onClick={onConfirm}
                            disabled={!canSubmit || isLoading}
                            isLoading={isLoading}
                            data-testid="admin-org-remove-member-submit"
                        >
                            {ADMIN_ORGS_COPY.removeMember}
                        </Button>
                    </div>
                </div>
            }
        >
            <div className={ADMIN_USERS_MODAL_FIELD}>
                {formError ? <Alert variant="error">{formError}</Alert> : null}
                <Textarea
                    label={ADMIN_USERS_COPY.reasonLabel}
                    value={reason}
                    onChange={(event) => onReasonChange(event.target.value)}
                    placeholder={ADMIN_USERS_COPY.reasonPlaceholder}
                    rows={4}
                    error={reasonError}
                    data-testid="admin-org-remove-member-reason"
                />
            </div>
        </NexiaPremiumModal>
    );
};
