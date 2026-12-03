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
    useCancelOrgProfessionalInvitationMutation,
    useGetOrgGymsQuery,
    useGetOrgProfessionalInvitationsQuery,
    useResendOrgProfessionalInvitationMutation,
    useSendOrgProfessionalInvitationMutation,
} from "@nexia/shared";
import type { OrgProfessionalRole } from "@nexia/shared";
import type { OrgTeamInviteRole, OrgTeamInviteValues } from "@/components/organization/OrgInviteTeamModal";
import { roleLabel } from "@/components/organization/orgSupervisionCopy";
import { ORG_INVITE_CANCEL_FAILED, ORG_INVITE_RESEND_FAILED } from "@/components/organization/organizationPortalPresentation";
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
    const [resendInvitation, resendState] = useResendOrgProfessionalInvitationMutation();
    const [cancelInvitation, cancelState] = useCancelOrgProfessionalInvitationMutation();
    const [rowError, setRowError] = useState<{ id: number; message: string } | null>(null);
    const [resentLink, setResentLink] = useState<{ id: number; link: string } | null>(null);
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
        invitationBusyId: resendState.isLoading
            ? resendState.originalArgs?.invitationId ?? null
            : cancelState.isLoading
              ? cancelState.originalArgs?.invitationId ?? null
              : null,
        invitationError: rowError,
        invitationLink: resentLink,
        resend: async (invitationId: number) => {
            if (activeOrgId == null) return;
            setRowError(null);
            setResentLink(null);
            try {
                const sent = await resendInvitation({ orgId: activeOrgId, invitationId }).unwrap();
                if (sent.magic_link != null) setResentLink({ id: sent.id, link: sent.magic_link });
            } catch (error) {
                setRowError({ id: invitationId, message: readInvitationError(error, ORG_INVITE_RESEND_FAILED) });
            }
        },
        cancelInvitation: async (invitationId: number) => {
            if (activeOrgId == null) return;
            setRowError(null);
            try {
                await cancelInvitation({ orgId: activeOrgId, invitationId }).unwrap();
                setResentLink(null);
            } catch (error) {
                setRowError({ id: invitationId, message: readInvitationError(error, ORG_INVITE_CANCEL_FAILED) });
            }
        },
    };
}
