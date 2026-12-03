/**
 * orgContextLabel.ts — Cómo se nombra un contexto en el selector.
 * Contexto: F1-P5b. Mi espacio no usa el nombre interno de la org personal.
 * La empresa se lee con el puesto de esa membresía.
 * Notas de mantenimiento: el texto vive en organizationPortalPresentation.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { ORG_CONTEXT_PERSONAL } from "./organizationPortalPresentation";
import { roleLabel } from "./orgSupervisionCopy";

export function contextOptionLabel(org: {
    is_personal: boolean;
    name: string;
    org_role: string;
}): string {
    if (org.is_personal) return ORG_CONTEXT_PERSONAL;
    return `${org.name} · ${roleLabel(org.org_role)}`;
}
