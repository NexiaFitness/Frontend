/**
 * useOrgMemberAccess.ts — Guarda el puesto y las sedes en una sola escritura.
 * Contexto: F1-ALCANCE. El dueño abre el modal. Una empresa de un centro
 * no marca acceso a todas: la sede única ya cubre la lista vacía.
 * Notas de mantenimiento: el resultado lo decide el servicio. Si falla,
 * el puesto no cambia.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import {
    useSaveOrgMemberAccessMutation,
    type OrgProfessionalRole,
    type SupervisionTrainer,
} from "@nexia/shared";
import type { OrgAccessValues } from "@/components/organization/OrgAccessModal";
import { personLabel, roleLabel } from "@/components/organization/orgSupervisionCopy";
import { useToast } from "@/components/ui/feedback";
import { ORG_ACCESS_FAILED, orgAccessSaved } from "@/components/organization/organizationPortalPresentation";
import { readOrgApiError } from "./useOrgGymForm";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgMemberAccess() {
    const { activeOrgId, orgRole, gymsQuery } = useOrgCompany();
    const [person, setPerson] = useState<SupervisionTrainer | null>(null);
    const [saveAccess, saveState] = useSaveOrgMemberAccessMutation();
    const { showSuccess } = useToast();
    const gyms = gymsQuery.data ?? [];

    const close = () => {
        setPerson(null);
        saveState.reset();
    };

    const submit = async (values: OrgAccessValues) => {
        if (activeOrgId == null || person?.user_id == null || saveState.isLoading) return;
        const choosing = values.role !== "org_owner" && gyms.length > 1;
        try {
            await saveAccess({
                orgId: activeOrgId,
                userId: person.user_id,
                role: values.role,
                access_all_gyms: values.role === "org_owner" || (choosing && values.allGyms),
                gym_ids: choosing && !values.allGyms ? values.gymIds : [],
            }).unwrap();
            showSuccess(orgAccessSaved(personLabel(person.nombre, person.apellidos)));
            close();
        } catch {
            // The modal keeps the form and shows the request error.
        }
    };

    return {
        canEdit: orgRole === "org_owner",
        open: person != null,
        person,
        gyms,
        roles: accessRoles(),
        sending: saveState.isLoading,
        error: saveState.isError ? readOrgApiError(saveState.error, ORG_ACCESS_FAILED) : null,
        openEdit: (trainer: SupervisionTrainer) => {
            if (trainer.user_id == null) return;
            saveState.reset();
            setPerson(trainer);
        },
        close,
        submit,
    };
}

function accessRoles(): { value: OrgProfessionalRole; label: string }[] {
    const roles: OrgProfessionalRole[] = ["trainer", "org_manager", "org_owner"];
    return roles.map((role) => ({ value: role, label: roleLabel(role) }));
}
