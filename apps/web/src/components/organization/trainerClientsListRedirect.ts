/**
 * trainerClientsListRedirect.ts — Destino de /dashboard/clients según el contexto.
 * Contexto: el dueño o gerente sin clientes propios no tiene roster de entrenador.
 * Esa ruta abre la lista de la empresa, o la del único centro si solo ve uno.
 * Notas de mantenimiento: con clientes propios se queda en «Mis clientes».
 * El entrenador de la empresa no entra al portal.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { OrgRole, OrganizationWithRoleOut } from "@nexia/shared";
import { companyPortalIsHome } from "./orgPortalAccess";
import { canAccessCompanyShell } from "@/hooks/organization/useOrgPortalNavModel";
import { orgCenterClientsPath, orgCompanyClientsPath } from "./orgPortalPaths";

export type TrainerClientsListDecision =
    | { kind: "loading" }
    | { kind: "stay" }
    | { kind: "redirect"; to: string };

export function resolveTrainerClientsListRedirect(input: {
    userRole: string | undefined;
    orgRole: OrgRole | null;
    activeOrgId: number | null;
    organizations: readonly OrganizationWithRoleOut[] | undefined;
    gyms: readonly { id: number }[] | undefined;
}): TrainerClientsListDecision {
    if (input.userRole !== "trainer") return { kind: "stay" };
    if (input.organizations == null) return { kind: "loading" };
    if (
        !companyPortalIsHome({
            userRole: input.userRole,
            orgRole: input.orgRole,
            activeOrgId: input.activeOrgId,
            organizations: input.organizations,
        })
    ) {
        return { kind: "stay" };
    }

    const org = input.organizations.find((item) => item.id === input.activeOrgId);
    if (org?.has_own_clients === true) return { kind: "stay" };

    const accessAllGyms = org?.access_all_gyms === true;
    if (canAccessCompanyShell({
        orgRole: input.orgRole,
        accessAllGyms,
        visibleGymCount: input.gyms?.length ?? 0,
    })) {
        return { kind: "redirect", to: orgCompanyClientsPath() };
    }
    if (input.gyms == null) return { kind: "loading" };
    if (input.gyms.length === 1) {
        return { kind: "redirect", to: orgCenterClientsPath(input.gyms[0].id) };
    }
    return { kind: "redirect", to: orgCompanyClientsPath() };
}
