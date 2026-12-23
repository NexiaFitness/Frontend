/**
 * OrgCreateCompanyModal.tsx — Alta de empresa con la sesión abierta.
 * Contexto: F1-P5b. Un nombre. Ese nombre es también el de la primera sede.
 * Notas de mantenimiento: no pregunta si entrena y no lleva texto de ayuda.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Input } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_CONTEXT_CANCEL,
    ORG_CONTEXT_CREATE,
    ORG_CONTEXT_NAME,
    ORG_CONTEXT_NAME_REQUIRED,
} from "./organizationPortalPresentation";

const COMPANY_NAME_MAX = 200;

export interface OrgCreateCompanyModalProps {
    open: boolean;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: (name: string) => void;
}

export const OrgCreateCompanyModal: React.FC<OrgCreateCompanyModalProps> = ({
    open,
    sending,
    error,
    onClose,
    onSubmit,
}) => {
    const [name, setName] = useState("");
    const [nameError, setNameError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        setName("");
        setNameError(null);
    }, [open]);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const trimmed = name.trim();
        if (trimmed.length === 0) {
            setNameError(ORG_CONTEXT_NAME_REQUIRED);
            return;
        }
        setNameError(null);
        onSubmit(trimmed);
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={ORG_CONTEXT_CREATE}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_CONTEXT_CANCEL}
                    </Button>
                    <Button type="submit" form="org-create-company" isLoading={sending}>
                        {ORG_CONTEXT_CREATE}
                    </Button>
                </div>
            }
        >
            <form id="org-create-company" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                <Input
                    variant="premium"
                    label={ORG_CONTEXT_NAME}
                    value={name}
                    maxLength={COMPANY_NAME_MAX}
                    onChange={(event) => {
                        setName(event.target.value);
                        if (nameError != null) setNameError(null);
                    }}
                    error={nameError ?? undefined}
                    isRequired
                    autoComplete="organization"
                />
            </form>
        </NexiaPremiumModal>
    );
};
