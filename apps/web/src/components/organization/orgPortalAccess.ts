/**
 * orgPortalAccess.ts — Quién puede ver el portal de empresa.
 * Contexto: F1-P5b. El rol sale del token. La lista de orgs solo dice si la
 * activa es una empresa (is_personal en false) y si sigue existiendo.
 * Notas de mantenimiento: Ajustes exige org_owner. Trainer y atleta vuelven
 * al dashboard de su rol. Sin datos todavía, se espera: no se redirige a ciegas.
 * El selector lo ve toda cuenta profesional, también con un solo contexto.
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

export type TrainerHomeEntry = "portal" | "dashboard" | "personal" | "sentence";

/**
 * /dashboard when the active company is gone.
 * Mi espacio is entered. No company and no Mi espacio is a sentence.
 */
export function resolveTrainerHomeEntry(input: {
    userRole: string | undefined;
    orgRole: OrgRole | null;
    activeOrgId: number | null;
    organizations: readonly OrganizationWithRoleOut[];
}): TrainerHomeEntry {
    if (
        companyPortalIsHome({
            userRole: input.userRole,
            orgRole: input.orgRole,
            activeOrgId: input.activeOrgId,
            organizations: input.organizations,
        })
    ) {
        return "portal";
    }
    if (input.organizations.some((organization) => organization.id === input.activeOrgId)) {
        return "dashboard";
    }
    if (input.organizations.some((organization) => organization.is_personal)) return "personal";
    if (input.organizations.some((organization) => !organization.is_personal)) return "dashboard";
    return "sentence";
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

/** El selector es la puerta de «Crear empresa». Un atleta y el admin de plataforma no lo ven. */
export function showsContextSelector(userRole: string | undefined): boolean {
    return userRole === "trainer";
}

/** Mi espacio primero. Las empresas conservan el orden en que llegaron. */
export function orderContextOrganizations<T extends { is_personal: boolean }>(
    organizations: readonly T[],
): T[] {
    return [
        ...organizations.filter((organization) => organization.is_personal),
        ...organizations.filter((organization) => !organization.is_personal),
    ];
}

/**
 * Inicio de una empresa si el puesto dirige. Mi espacio y el entrenador
 * de una empresa entran en el panel de entrenador.
 */
/** Inicio vacío, y solo hasta que lo deje pasar. */
export function coachingOfferOnHome(input: {
    orgRole: OrgRole | null;
    coachesClients: boolean;
    offerDismissed: boolean;
    activeClients: number | null;
}): boolean {
    if (!coachingOfferOnTeam(input)) return false;
    if (input.offerDismissed || input.activeClients == null) return false;
    return input.activeClients === 0;
}

/** Equipo la sigue ofreciendo aunque Inicio ya la haya ocultado. */
export function coachingOfferOnTeam(input: {
    orgRole: OrgRole | null;
    coachesClients: boolean;
}): boolean {
    if (input.orgRole !== "org_owner" && input.orgRole !== "org_manager") return false;
    return input.coachesClients === false;
}

/** Equipo, bajo el título, cuando esta persona ya entrena en la empresa. */
export function coachingStopOnTeam(input: {
    orgRole: OrgRole | null;
    coachesClients: boolean;
}): boolean {
    if (input.orgRole !== "org_owner" && input.orgRole !== "org_manager") return false;
    return input.coachesClients === true;
}

export function contextEntryPath(org: {
    is_personal: boolean;
    org_role: OrgRole;
}): "/dashboard" | "/dashboard/org" {
    if (!org.is_personal && (org.org_role === "org_owner" || org.org_role === "org_manager")) {
        return "/dashboard/org";
    }
    return "/dashboard";
}
