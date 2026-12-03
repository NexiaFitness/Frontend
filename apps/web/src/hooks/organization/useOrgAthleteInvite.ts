/**
 * useOrgAthleteInvite.ts — Envía la invitación de atleta de la empresa activa.
 * Contexto: F1-P5b. No manda entrenador. El texto de error es el de la API.
 * Notas de mantenimiento: al enviar, la caché de la empresa se invalida.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import { useSendOrgAthleteInvitationMutation } from "@nexia/shared";
import { ORG_INVITE_FAILED } from "@/components/organization/organizationPortalPresentation";
import type { OrgAthleteInviteValues } from "@/components/organization/OrgInviteAthleteModal";
import { useOrgCompany } from "./useOrgCompany";

export function readInvitationError(error: unknown, fallback = ORG_INVITE_FAILED): string {
    if (typeof error === "object" && error !== null && "data" in error) {
        const data = (error as { data?: unknown }).data;
        if (typeof data === "object" && data !== null && "detail" in data) {
            const detail = (data as { detail?: unknown }).detail;
            if (typeof detail === "string" && detail.length > 0) return detail;
        }
    }
    return fallback;
}

export function useOrgAthleteInvite() {
    const { activeOrgId } = useOrgCompany();
    const [open, setOpen] = useState(false);
    const [link, setLink] = useState<string | null>(null);
    const [send, state] = useSendOrgAthleteInvitationMutation();

    const close = () => {
        setOpen(false);
        setLink(null);
        state.reset();
    };

    const submit = async (values: OrgAthleteInviteValues) => {
        if (activeOrgId == null) return;
        try {
            const sent = await send({ orgId: activeOrgId, body: values }).unwrap();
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
    };
}
