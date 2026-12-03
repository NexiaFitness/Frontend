/**
 * useOrgProfessionalInvite.ts — Envía la invitación de un puesto.
 * Contexto: F1-P5b. El administrador elige el puesto. El responsable solo
 * invita entrenadores. Con un centro no se mandan sedes.
 * Notas de mantenimiento: el listado de pendientes usa la misma caché.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import {
    useGetOrgGymsQuery,
    useGetOrgProfessionalInvitationsQuery,
    useSendOrgProfessionalInvitationMutation,
} from "@nexia/shared";
import type { OrgProfessionalRole } from "@nexia/shared";
import type { OrgTeamInviteRole, OrgTeamInviteValues } from "@/components/organization/OrgInviteTeamModal";
import { roleLabel } from "@/components/organization/orgSupervisionCopy";
import { readInvitationError } from "./useOrgAthleteInvite";
import { useOrgCompany } from "./useOrgCompany";

function teamInviteRoles(orgRole: string | null): OrgTeamInviteRole[] {
    const trainer = { value: "trainer" as const, label: roleLabel("trainer") };
    if (orgRole !== "org_owner") return [trainer];
    return [
        trainer,
        { value: "org_manager" as OrgProfessionalRole, label: roleLabel("org_manager") },
        { value: "org_owner" as OrgProfessionalRole, label: roleLabel("org_owner") },
    ];
}

export function useOrgProfessionalInvite() {
    const { activeOrgId, orgRole } = useOrgCompany();
    const companyReady = activeOrgId != null;
    const [open, setOpen] = useState(false);
    const [link, setLink] = useState<string | null>(null);
    const [send, state] = useSendOrgProfessionalInvitationMutation();
    const pendingQuery = useGetOrgProfessionalInvitationsQuery(activeOrgId ?? 0, { skip: !companyReady });
    const gymsQuery = useGetOrgGymsQuery(activeOrgId ?? 0, { skip: !companyReady });

    const close = () => {
        setOpen(false);
        setLink(null);
        state.reset();
    };

    const submit = async (values: OrgTeamInviteValues) => {
        if (activeOrgId == null) return;
        const body =
            values.gymIds.length > 0
                ? { email: values.email, role: values.role, gym_ids: values.gymIds }
                : { email: values.email, role: values.role };
        try {
            const sent = await send({ orgId: activeOrgId, body }).unwrap();
            setLink(sent.magic_link);
        } catch {
            setLink(null);
        }
    };

    return {
        open,
        openInvite: () => {
            setLink(null);
            state.reset();
            setOpen(true);
        },
        close,
        submit,
        sending: state.isLoading,
        error: state.isError ? readInvitationError(state.error) : null,
        link,
        roles: teamInviteRoles(orgRole),
        gyms: gymsQuery.data ?? [],
        pending: pendingQuery.data ?? [],
    };
}
