/**
 * OrgAccessModal.tsx — Puesto y centros de alguien que ya está en la empresa.
 * Contexto: F1-P5b. Solo el dueño lo abre. «Quitar de la empresa» no entra:
 * espera a F1-P4.
 * Notas de mantenimiento: con un centro no se pide sede. El administrador
 * ve todos los centros y el interruptor no sale.
 * @author Frontend Team
 * @since 2026-12-03
 */

import React, { useState } from "react";
import type { OrgProfessionalRole } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { Checkbox, FormCombobox, FormField } from "@/components/ui/forms";
import { NexiaSwitch } from "@/components/ui/forms/NexiaSwitch";
import { Alert } from "@/components/ui/feedback";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS } from "@/components/ui/modals/nexiaPremiumConfirmPresentation";
import {
    ORG_ACCESS_ALL,
    ORG_ACCESS_SAVE,
    ORG_ACCESS_TITLE,
    ORG_INVITE_CANCEL,
    ORG_INVITE_GYMS,
    ORG_INVITE_GYMS_REQUIRED,
    ORG_INVITE_ROLE,
} from "./organizationPortalPresentation";
import type { OrgTeamInviteGym, OrgTeamInviteRole } from "./OrgInviteTeamModal";

export interface OrgAccessValues {
    role: OrgProfessionalRole;
    allGyms: boolean;
    gymIds: number[];
}

export interface OrgAccessModalProps {
    open: boolean;
    personName: string;
    initialRole: OrgProfessionalRole;
    initialAllGyms: boolean;
    initialGymIds: number[];
    sending: boolean;
    error: string | null;
    roles: OrgTeamInviteRole[];
    gyms: OrgTeamInviteGym[];
    onClose: () => void;
    onSubmit: (values: OrgAccessValues) => void;
}

export const OrgAccessModal: React.FC<OrgAccessModalProps> = ({
    open,
    personName,
    initialRole,
    initialAllGyms,
    initialGymIds,
    sending,
    error,
    roles,
    gyms,
    onClose,
    onSubmit,
}) => {
    const [role, setRole] = useState<OrgProfessionalRole>(initialRole);
    const [allGyms, setAllGyms] = useState(initialAllGyms);
    const [gymIds, setGymIds] = useState<number[]>(initialGymIds);
    const [gymError, setGymError] = useState<string | null>(null);
    const asksGyms = gyms.length > 1 && role !== "org_owner";

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (sending) return;
        const nextGymError = asksGyms && !allGyms && gymIds.length === 0 ? ORG_INVITE_GYMS_REQUIRED : null;
        setGymError(nextGymError);
        if (nextGymError != null) return;
        onSubmit({
            role,
            allGyms: asksGyms ? allGyms : true,
            gymIds: asksGyms && !allGyms ? gymIds : [],
        });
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
            title={ORG_ACCESS_TITLE}
            description={personName}
            footer={
                <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                    <Button type="button" variant="ghost-primary" onClick={onClose} disabled={sending}>
                        {ORG_INVITE_CANCEL}
                    </Button>
                    <Button type="submit" form="org-access-form" isLoading={sending}>
                        {ORG_ACCESS_SAVE}
                    </Button>
                </div>
            }
        >
            <form id="org-access-form" className="flex flex-col gap-4" onSubmit={submit}>
                {error != null ? <Alert variant="error" title={error} /> : null}
                <FormField label={ORG_INVITE_ROLE} htmlFor="org-access-role" variant="premium" required>
                    <FormCombobox
                        id="org-access-role"
                        ariaLabel={ORG_INVITE_ROLE}
                        value={role}
                        options={roles.map((item) => ({ value: item.value, label: item.label }))}
                        onChange={(value) => setRole(value as OrgProfessionalRole)}
                        variant="premium"
                    />
                </FormField>
                {asksGyms ? (
                    <div className="flex flex-col gap-3">
                        <NexiaSwitch
                            id="org-access-all-gyms"
                            label={ORG_ACCESS_ALL}
                            checked={allGyms}
                            onChange={setAllGyms}
                            disabled={sending}
                        />
                        {allGyms ? null : (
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
                                {gymError != null ? <p className="text-sm text-destructive">{gymError}</p> : null}
                            </fieldset>
                        )}
                    </div>
                ) : null}
            </form>
        </NexiaPremiumModal>
    );
};
