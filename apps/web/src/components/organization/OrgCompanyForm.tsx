/**
 * OrgCompanyForm.tsx — Nombre, descripción y correo de facturación.
 * Contexto: F1-P5b, pestaña Empresa de Ajustes. PATCH /organizations/{id}.
 * Notas de mantenimiento: no muestra cupos, suscripción ni logotipo.
 * El nombre vacío no llama a la API.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { Input, Textarea } from "@/components/ui/forms";
import { Alert } from "@/components/ui/feedback";
import {
    ORG_COMPANY_BILLING_EMAIL,
    ORG_COMPANY_DESCRIPTION,
    ORG_COMPANY_EMAIL_INVALID,
    ORG_COMPANY_NAME,
    ORG_COMPANY_SAVE,
    ORG_GYM_NAME_REQUIRED,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";

export interface OrgCompanyFormValues {
    name: string;
    description: string;
    billingEmail: string;
}

export interface OrgCompanyFormProps {
    initialName: string;
    initialDescription: string;
    initialBillingEmail: string;
    sending: boolean;
    error: string | null;
    onSubmit: (values: OrgCompanyFormValues) => void;
}

function billingEmailError(value: string): string | null {
    if (value.length === 0) return null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return ORG_COMPANY_EMAIL_INVALID;
    return null;
}

export const OrgCompanyForm: React.FC<OrgCompanyFormProps> = ({
    initialName,
    initialDescription,
    initialBillingEmail,
    sending,
    error,
    onSubmit,
}) => {
    const [name, setName] = useState(initialName);
    const [description, setDescription] = useState(initialDescription);
    const [billingEmail, setBillingEmail] = useState(initialBillingEmail);
    const [nameError, setNameError] = useState<string | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (sending) return;
        const nextName = name.trim();
        const nextEmail = billingEmail.trim();
        const nextNameError = nextName.length === 0 ? ORG_GYM_NAME_REQUIRED : null;
        const nextEmailError = billingEmailError(nextEmail);
        setNameError(nextNameError);
        setEmailError(nextEmailError);
        if (nextNameError != null || nextEmailError != null) return;
        onSubmit({ name: nextName, description: description.trim(), billingEmail: nextEmail });
    };

    return (
        <form className={ORG_PORTAL_SECTION} noValidate onSubmit={submit}>
            {error != null ? <Alert variant="error" title={error} /> : null}
            <Input
                variant="premium"
                label={ORG_COMPANY_NAME}
                value={name}
                onChange={(event) => setName(event.target.value)}
                error={nameError ?? undefined}
                isRequired
                maxLength={200}
                autoComplete="organization"
            />
            <Textarea
                variant="premium"
                label={ORG_COMPANY_DESCRIPTION}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
            />
            <Input
                variant="premium"
                type="text"
                inputMode="email"
                label={ORG_COMPANY_BILLING_EMAIL}
                value={billingEmail}
                onChange={(event) => setBillingEmail(event.target.value)}
                error={emailError ?? undefined}
                maxLength={255}
                autoComplete="email"
            />
            <div className="flex justify-end">
                <Button type="submit" isLoading={sending}>
                    {ORG_COMPANY_SAVE}
                </Button>
            </div>
        </form>
    );
};
