/**
 * OrgInviteAthleteModal.tsx — Alta de un atleta desde la empresa.
 * Contexto: F1-P5b llama a la invitación de atleta. No elige entrenador:
 * quien invita es administrador y el cliente queda sin responsable.
 * Notas de mantenimiento: el enlace solo se enseña si la API lo devuelve.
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
    ORG_INVITE_ATHLETE_BODY,
    ORG_INVITE_ATHLETE_TITLE,
    ORG_INVITE_CANCEL,
    ORG_INVITE_EMAIL,
    ORG_INVITE_EMAIL_REQUIRED,
    ORG_INVITE_LAST_NAME,
    ORG_INVITE_LINK,
    ORG_INVITE_NAME,
    ORG_INVITE_NAME_REQUIRED,
    ORG_INVITE_SEND,
    ORG_INVITE_SENT,
} from "./organizationPortalPresentation";

export interface OrgAthleteInviteValues {
    nombre: string;
    apellidos: string;
    email: string;
}

export interface OrgInviteAthleteModalProps {
    open: boolean;
    sending: boolean;
    error: string | null;
    link: string | null;
    onClose: () => void;
    onSubmit: (values: OrgAthleteInviteValues) => void;
}

function emailLooksValid(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const OrgInviteAthleteModal: React.FC<OrgInviteAthleteModalProps> = ({
    open,
    sending,
    error,
    link,
    onClose,
    onSubmit,
}) => {
    const [nombre, setNombre] = useState("");
    const [apellidos, setApellidos] = useState("");
    const [email, setEmail] = useState("");
    const [nombreError, setNombreError] = useState<string | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);
    const sent = link != null;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const nextName = nombre.trim();
        const nameError = nextName.length === 0 ? ORG_INVITE_NAME_REQUIRED : null;
        const mailError = emailLooksValid(email) ? null : ORG_INVITE_EMAIL_REQUIRED;
        setNombreError(nameError);
        setEmailError(mailError);
        if (nameError != null || mailError != null) return;
        onSubmit({ nombre: nextName, apellidos: apellidos.trim(), email: email.trim() });
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={ORG_INVITE_ATHLETE_TITLE}
            description={ORG_INVITE_ATHLETE_BODY}
            footer={
                sent ? null : (
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                            {ORG_INVITE_CANCEL}
                        </Button>
                        <Button type="submit" form="org-invite-athlete" isLoading={sending}>
                            {ORG_INVITE_SEND}
                        </Button>
                    </div>
                )
            }
        >
            {sent ? (
                <div className="space-y-3">
                    <Alert variant="success" title={ORG_INVITE_SENT} />
                    <p className="text-sm text-muted-foreground">{ORG_INVITE_LINK}</p>
                    <a href={link} className="break-all text-sm text-primary">
                        {link}
                    </a>
                </div>
            ) : (
                <form id="org-invite-athlete" className="flex flex-col gap-4" onSubmit={submit}>
                    {error != null ? <Alert variant="error" title={error} /> : null}
                    <Input
                        variant="premium"
                        label={ORG_INVITE_NAME}
                        value={nombre}
                        onChange={(event) => setNombre(event.target.value)}
                        error={nombreError ?? undefined}
                        isRequired
                        autoComplete="given-name"
                    />
                    <Input
                        variant="premium"
                        label={ORG_INVITE_LAST_NAME}
                        value={apellidos}
                        onChange={(event) => setApellidos(event.target.value)}
                        autoComplete="family-name"
                    />
                    <Input
                        variant="premium"
                        type="email"
                        label={ORG_INVITE_EMAIL}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        error={emailError ?? undefined}
                        isRequired
                        autoComplete="email"
                    />
                </form>
            )}
        </NexiaPremiumModal>
    );
};
