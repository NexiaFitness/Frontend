/**
 * OrgInviteTeamModal.tsx — Alta de un puesto desde Equipo.
 * Contexto: F1-P5b llama a la invitación profesional. No crea un cliente.
 * Notas de mantenimiento: con un solo centro no se pide sede. El administrador
 * entra en todos. El enlace solo se enseña si la API lo devuelve.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import type { OrgProfessionalRole } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { Checkbox, FormCombobox, FormField, Input } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_INVITE_CANCEL,
    ORG_INVITE_EMAIL,
    ORG_INVITE_EMAIL_REQUIRED,
    ORG_INVITE_GYMS,
    ORG_INVITE_GYMS_REQUIRED,
    ORG_INVITE_LINK,
    ORG_INVITE_ROLE,
    ORG_INVITE_SEND,
    ORG_INVITE_SENT,
    ORG_INVITE_TEAM_BODY,
    ORG_INVITE_TEAM_TITLE,
} from "./organizationPortalPresentation";

export interface OrgTeamInviteRole {
    value: OrgProfessionalRole;
    label: string;
}

export interface OrgTeamInviteGym {
    id: number;
    name: string;
}

export interface OrgTeamInviteValues {
    email: string;
    role: OrgProfessionalRole;
    gymIds: number[];
}

export interface OrgInviteTeamModalProps {
    open: boolean;
    sending: boolean;
    error: string | null;
    link: string | null;
    roles: OrgTeamInviteRole[];
    gyms: OrgTeamInviteGym[];
    onClose: () => void;
    onSubmit: (values: OrgTeamInviteValues) => void;
}

function emailLooksValid(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const OrgInviteTeamModal: React.FC<OrgInviteTeamModalProps> = ({
    open,
    sending,
    error,
    link,
    roles,
    gyms,
    onClose,
    onSubmit,
}) => {
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<OrgProfessionalRole>(roles[0]?.value ?? "trainer");
    const [gymIds, setGymIds] = useState<number[]>([]);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [gymError, setGymError] = useState<string | null>(null);
    const sent = link != null;
    const asksGyms = gyms.length > 1 && role !== "org_owner";

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const mailError = emailLooksValid(email) ? null : ORG_INVITE_EMAIL_REQUIRED;
        const nextGymError = asksGyms && gymIds.length === 0 ? ORG_INVITE_GYMS_REQUIRED : null;
        setEmailError(mailError);
        setGymError(nextGymError);
        if (mailError != null || nextGymError != null) return;
        onSubmit({ email: email.trim(), role, gymIds: asksGyms ? gymIds : [] });
    };

    const toggleGym = (gymId: number) => {
        setGymIds((current) =>
            current.includes(gymId) ? current.filter((id) => id !== gymId) : [...current, gymId],
        );
    };

    return (
        <NexiaPremiumModal
            isOpen={open}
            onClose={onClose}
            isLoading={sending}
            title={ORG_INVITE_TEAM_TITLE}
            description={ORG_INVITE_TEAM_BODY}
            footer={
                sent ? null : (
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                            {ORG_INVITE_CANCEL}
                        </Button>
                        <Button type="submit" form="org-invite-team" isLoading={sending}>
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
                <form id="org-invite-team" className="flex flex-col gap-4" onSubmit={submit}>
                    {error != null ? <Alert variant="error" title={error} /> : null}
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
                    {roles.length > 1 ? (
                        <FormField label={ORG_INVITE_ROLE} htmlFor="org-invite-role" variant="premium" required>
                            <FormCombobox
                                id="org-invite-role"
                                ariaLabel={ORG_INVITE_ROLE}
                                value={role}
                                options={roles.map((item) => ({ value: item.value, label: item.label }))}
                                onChange={(value) => setRole(value as OrgProfessionalRole)}
                                variant="premium"
                            />
                        </FormField>
                    ) : null}
                    {asksGyms ? (
                        <fieldset className="flex flex-col gap-2">
                            <legend className="text-sm font-medium text-foreground">{ORG_INVITE_GYMS}</legend>
                            {gyms.map((gym) => (
                                <Checkbox
                                    key={gym.id}
                                    label={gym.name}
                                    checked={gymIds.includes(gym.id)}
                                    onChange={() => toggleGym(gym.id)}
                                />
                            ))}
                            {gymError != null ? (
                                <p className="text-sm text-destructive">{gymError}</p>
                            ) : null}
                        </fieldset>
                    ) : null}
                </form>
            )}
        </NexiaPremiumModal>
    );
}
