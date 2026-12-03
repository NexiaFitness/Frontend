/**
 * organization.ts — Contratos de organización que el cliente usa en F1-P5a.
 * Contexto: copiados de OrganizationWithRoleOut (GET /organizations/me) y del
 * cuerpo que devuelve POST /auth/switch-org/{org_id}. GET /auth/me no trae
 * la org: sigue siendo UserOut.
 * Notas de mantenimiento: no añadir campos que el backend no serializa.
 * @author Frontend
 * @since v6.3.0
 */

export const ORG_ROLES = ["org_owner", "org_manager", "trainer", "client"] as const;

export type OrgRole = (typeof ORG_ROLES)[number];

export function parseOrgRole(value: unknown): OrgRole | null {
    if (typeof value !== "string") return null;
    return (ORG_ROLES as readonly string[]).includes(value) ? (value as OrgRole) : null;
}

/** GET /organizations/me — OrganizationWithRoleOut. */
export interface OrganizationWithRoleOut {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    logo_url: string | null;
    is_personal: boolean;
    subscription_tier: string;
    subscription_expires_at: string | null;
    max_trainers: number;
    max_clients: number;
    billing_email: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    org_role: OrgRole;
    /** This membership trains clients in this organization. */
    coaches_clients: boolean;
    /** Inicio already hid the offer. Equipo can still show it. */
    coaching_offer_dismissed: boolean;
    /** Active primary clients of this card in this organization. */
    has_own_clients: boolean;
}

/**
 * POST /auth/switch-org/{org_id}.
 * refresh_token solo viene si el cuerpo envió el refresh: P1b rota la sesión.
 */
export interface SwitchOrgResponse {
    access_token: string;
    token_type: string;
    active_org_id: number;
    org_role: OrgRole;
    refresh_token?: string;
}

export interface SwitchOrgArgs {
    orgId: number;
    refresh_token?: string;
}
