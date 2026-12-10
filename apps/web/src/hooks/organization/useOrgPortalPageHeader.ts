/**
 * useOrgPortalPageHeader.ts — Ceja y título de página según modo empresa | centro.
 *
 * Contexto: N2B apartado A. Centro: ceja = nombre gym, título = sección.
 * Notas de mantenimiento: sin nombre de empresa en modo centro.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { ORG_PORTAL_EYEBROW_LABEL } from "@/components/organization/organizationPortalPresentation";
import { useOrgCenterRoute } from "./useOrgCenterRoute";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgPortalPageHeader(sectionTitle: string, countSubtitle?: string) {
    const { isCenterScope, gymName } = useOrgCenterRoute();
    const { org } = useOrgCompany();

    if (isCenterScope && gymName.length > 0) {
        return {
            eyebrow: gymName,
            title: sectionTitle,
            subtitle: countSubtitle,
        };
    }

    return {
        eyebrow: ORG_PORTAL_EYEBROW_LABEL,
        title: sectionTitle,
        subtitle: countSubtitle ?? org?.name,
    };
}