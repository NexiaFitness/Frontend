/**
 * useOrgGymForm.ts — Abre el modal de un centro y guarda nombre y dirección.
 * Contexto: F1-P5b llama a POST y PATCH /organizations/{id}/gyms.
 * Notas de mantenimiento: archivar no está. Una dirección vacía se guarda como null.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import { useCreateOrgGymMutation, useUpdateOrgGymMutation, type OrgGymSummary } from "@nexia/shared";
import type { OrgGymFormValues } from "@/components/organization/OrgGymModal";
import { ORG_GYM_FAILED } from "@/components/organization/organizationPortalPresentation";
import { useOrgCompany } from "./useOrgCompany";

export function readOrgApiError(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null && "data" in error) {
        const data = (error as { data?: unknown }).data;
        if (typeof data === "object" && data !== null && "detail" in data) {
            const detail = (data as { detail?: unknown }).detail;
            if (typeof detail === "string" && detail.length > 0) return detail;
        }
    }
    return fallback;
}

export function useOrgGymForm() {
    const { activeOrgId } = useOrgCompany();
    const [creating, setCreating] = useState(false);
    const [draft, setDraft] = useState<OrgGymSummary | null>(null);
    const [createGym, createState] = useCreateOrgGymMutation();
    const [updateGym, updateState] = useUpdateOrgGymMutation();
    const sending = createState.isLoading || updateState.isLoading;
    const failed = createState.isError ? createState.error : updateState.isError ? updateState.error : null;

    const close = () => {
        setCreating(false);
        setDraft(null);
        createState.reset();
        updateState.reset();
    };

    const submit = async (values: OrgGymFormValues) => {
        if (activeOrgId == null || sending) return;
        const body = { name: values.name, address: values.address.length > 0 ? values.address : null };
        try {
            if (draft == null) {
                await createGym({ orgId: activeOrgId, ...body }).unwrap();
            } else {
                await updateGym({ orgId: activeOrgId, gymId: draft.id, ...body }).unwrap();
            }
            close();
        } catch {
            // The modal keeps the form and shows the request error.
        }
    };

    return {
        open: creating || draft != null,
        mode: draft == null ? ("create" as const) : ("edit" as const),
        initialName: draft?.name ?? "",
        initialAddress: draft?.address ?? "",
        formKey: draft == null ? "create" : `edit-${draft.id}`,
        sending,
        error: failed != null ? readOrgApiError(failed, ORG_GYM_FAILED) : null,
        openCreate: () => {
            setDraft(null);
            createState.reset();
            updateState.reset();
            setCreating(true);
        },
        openEdit: (gym: OrgGymSummary) => {
            setCreating(false);
            createState.reset();
            updateState.reset();
            setDraft(gym);
        },
        close,
        submit,
    };
}
