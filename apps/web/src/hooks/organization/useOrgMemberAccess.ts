/**
 * useOrgMemberAccess.ts — Guarda el puesto y, si hay varios centros, las sedes.
 * Contexto: F1-P5b. PATCH del puesto y PUT de las sedes. Solo el dueño abre
 * el modal. La baja de quien tiene clientes sigue en F1-P4.
 * Notas de mantenimiento: el administrador ve todos los centros, así que
 * esa fila no llama al PUT. Un centro tampoco: no hay nada que repartir.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import {
    useSetOrgMemberGymsMutation,
    useUpdateOrgMemberRoleMutation,
    type OrgProfessionalRole,
    type SupervisionTrainer,
} from "@nexia/shared";
import type { OrgAccessValues } from "@/components/organization/OrgAccessModal";
import { roleLabel } from "@/components/organization/orgSupervisionCopy";
import { ORG_ACCESS_FAILED } from "@/components/organization/organizationPortalPresentation";
import { readOrgApiError } from "./useOrgGymForm";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgMemberAccess() {
    const { activeOrgId, orgRole, gymsQuery } = useOrgCompany();
    const [person, setPerson] = useState<SupervisionTrainer | null>(null);
    const [updateRole, roleState] = useUpdateOrgMemberRoleMutation();
    const [setGyms, gymState] = useSetOrgMemberGymsMutation();
    const sending = roleState.isLoading || gymState.isLoading;
    const failed = roleState.isError ? roleState.error : gymState.isError ? gymState.error : null;
    const gyms = gymsQuery.data ?? [];

    const close = () => {
        setPerson(null);
        roleState.reset();
        gymState.reset();
    };

    const submit = async (values: OrgAccessValues) => {
        if (activeOrgId == null || person?.user_id == null || sending) return;
        const userId = person.user_id;
        try {
            await updateRole({ orgId: activeOrgId, userId, role: values.role }).unwrap();
            if (values.role !== "org_owner" && gyms.length > 1) {
                await setGyms({
                    orgId: activeOrgId,
                    userId,
                    access_all_gyms: values.allGyms,
                    gym_ids: values.allGyms ? [] : values.gymIds,
                }).unwrap();
            }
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
        sending,
        error: failed != null ? readOrgApiError(failed, ORG_ACCESS_FAILED) : null,
        openEdit: (trainer: SupervisionTrainer) => {
            if (trainer.user_id == null) return;
            roleState.reset();
            gymState.reset();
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
