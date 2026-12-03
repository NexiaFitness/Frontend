/**
 * orgPortalAccess.ts — Quién puede ver el portal de empresa.
 * Contexto: F1-P5b. El rol sale del token. La lista de orgs solo dice si la
 * activa es una empresa (is_personal en false) y si sigue existiendo.
 * Notas de mantenimiento: Ajustes exige org_owner. Trainer y atleta vuelven
 * al dashboard de su rol. Sin datos todavía, se espera: no se redirige a ciegas.
 * @author Frontend Team
 * @since 2026-12-02
 */

import type { OrgRole, OrganizationWithRoleOut } from "@nexia/shared";

export type OrgPortalDecision =
    | { kind: "loading" }
    | { kind: "error" }
    | { kind: "redirect"; to: "/dashboard" | "/dashboard/org" }
    | { kind: "allow" };

const MANAGER_ROLES: readonly OrgRole[] = ["org_owner", "org_manager"];

export function resolveOrgPortalAccess(input: {
    activeOrgId: number | null;
    orgRole: OrgRole | null;
    settings: boolean;
    organizations: readonly OrganizationWithRoleOut[] | undefined;
    organizationsError: boolean;
}): OrgPortalDecision {
    if (input.orgRole == null || !MANAGER_ROLES.includes(input.orgRole)) {
        return { kind: "redirect", to: "/dashboard" };
    }
    if (input.activeOrgId == null) {
        return { kind: "redirect", to: "/dashboard" };
    }
    if (input.organizationsError) return { kind: "error" };
    if (input.organizations == null) return { kind: "loading" };

    const org = input.organizations.find((item) => item.id === input.activeOrgId);
    if (org == null || org.is_personal) {
        return { kind: "redirect", to: "/dashboard" };
    }
    if (input.settings && input.orgRole !== "org_owner") {
        return { kind: "redirect", to: "/dashboard/org" };
    }
    return { kind: "allow" };
}

/** El índice /dashboard es el portal cuando la org activa es una empresa. */
export function companyPortalIsHome(input: {
    userRole: string | undefined;
    orgRole: OrgRole | null;
    activeOrgId: number | null;
    organizations: readonly OrganizationWithRoleOut[] | undefined;
}): boolean {
    if (input.userRole !== "trainer") return false;
    if (input.orgRole !== "org_owner" && input.orgRole !== "org_manager") return false;
    if (input.activeOrgId == null || input.organizations == null) return false;
    const org = input.organizations.find((item) => item.id === input.activeOrgId);
    return org != null && org.is_personal === false;
}
