/**
 * OrgGymModal.tsx — Alta y edición del nombre y la dirección de un centro.
 * Contexto: F1-P5b. El archivo de un centro es F1-CENTRO-ARCHIVO y no entra.
 * Notas de mantenimiento: el nombre vacío no llama a la API. La dirección puede ir vacía.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Input } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_GYM_ADDRESS,
    ORG_GYM_CREATE,
    ORG_GYM_CREATE_TITLE,
    ORG_GYM_EDIT_TITLE,
    ORG_GYM_NAME,
    ORG_GYM_NAME_REQUIRED,
    ORG_GYM_SAVE,
    ORG_INVITE_CANCEL,
} from "./organizationPortalPresentation";

export interface OrgGymFormValues {
    name: string;
    address: string;
}

export interface OrgGymModalProps {
    open: boolean;
    mode: "create" | "edit";
    initialName: string;
    initialAddress: string;
    sending: boolean;
    error: string | null;
    onClose: () => void;
    onSubmit: (values: OrgGymFormValues) => void;
}

export const OrgGymModal: React.FC<OrgGymModalProps> = ({
    open,
    mode,
    initialName,
    initialAddress,
    sending,
    error,
    onClose,
    onSubmit,
}) => {
    const [name, setName] = useState(initialName);
    const [address, setAddress] = useState(initialAddress);
    const [nameError, setNameError] = useState<string | null>(null);
    const creating = mode === "create";

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const nextName = name.trim();
        const nextError = nextName.length === 0 ? ORG_GYM_NAME_REQUIRED : null;
        setNameError(nextError);
        if (nextError != null) return;
        onSubmit({ name: nextName, address: address.trim() });
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={creating ? ORG_GYM_CREATE_TITLE : ORG_GYM_EDIT_TITLE}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="submit" form="org-gym-form" isLoading={sending}>
                        {creating ? ORG_GYM_CREATE : ORG_GYM_SAVE}
                    </Button>
                </div>
            }
        >
            <form id="org-gym-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                <Input
                    variant="premium"
                    label={ORG_GYM_NAME}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    error={nameError ?? undefined}
                    isRequired
                    autoComplete="organization"
                />
                <Input
                    variant="premium"
                    label={ORG_GYM_ADDRESS}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    autoComplete="street-address"
                />
            </form>
        </NexiaPremiumModal>
    );
};
