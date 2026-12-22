/**
 * useOrgCompanyForm.ts — Guarda el nombre y los datos de la empresa.
 * Contexto: F1-P5b llama a PATCH /organizations/{id}. El dueño es el único
 * que entra en esta pantalla.
 * Notas de mantenimiento: un texto vacío se envía como null. El nombre
 * vacío no llega aquí: lo para el formulario.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useUpdateOrganizationMutation } from "@nexia/shared";
import type { OrgCompanyFormValues } from "@/components/organization/OrgCompanyForm";
import { ORG_COMPANY_FAILED, ORG_COMPANY_SAVED } from "@/components/organization/organizationPortalPresentation";
import { useToast } from "@/components/ui/feedback";
import { readOrgApiError } from "./useOrgGymForm";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgCompanyForm() {
    const { activeOrgId } = useOrgCompany();
    const [updateCompany, state] = useUpdateOrganizationMutation();
    const { showSuccess } = useToast();

    const submit = async (values: OrgCompanyFormValues) => {
        if (activeOrgId == null || state.isLoading) return;
        try {
            await updateCompany({
                orgId: activeOrgId,
                name: values.name,
                description: values.description.length > 0 ? values.description : null,
                billing_email: values.billingEmail.length > 0 ? values.billingEmail : null,
            }).unwrap();
            showSuccess(ORG_COMPANY_SAVED);
        } catch {
            // The form keeps the fields and shows the request error.
        }
    };

    return {
        sending: state.isLoading,
        error: state.isError ? readOrgApiError(state.error, ORG_COMPANY_FAILED) : null,
        submit,
    };
}
