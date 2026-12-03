/**
 * orgProfessionalInvite.ts — Alta de un puesto en la empresa.
 * Contexto: POST y GET /organizations/{id}/professional-invitations.
 * Aceptar no crea un cliente. La membresía nace cuando la persona acepta.
 * Notas de mantenimiento: el listado no trae el enlace. Solo la respuesta
 * del envío lo trae, y solo fuera de un despliegue.
 * @author Frontend
 * @since 2026-12-03
 */

export type OrgProfessionalRole = "org_owner" | "org_manager" | "trainer";

export interface OrgProfessionalInvitationCreate {
    email: string;
    role: OrgProfessionalRole;
    access_all_gyms?: boolean;
    gym_ids?: number[];
}

export interface OrgProfessionalInvitation {
    id: number;
    email: string;
    role: string;
    status: string;
    organization_id: number;
    expires_at: string;
    magic_link: string | null;
}

export interface OrgProfessionalInvitationPending {
    id: number;
    email: string;
    role: string;
    status: string;
    expires_at: string;
    created_at: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function readPending(data: unknown): OrgProfessionalInvitationPending | null {
    if (!isRecord(data)) return null;
    if (typeof data.id !== "number" || !Number.isInteger(data.id) || data.id <= 0) return null;
    if (typeof data.email !== "string" || data.email.length === 0) return null;
    if (typeof data.role !== "string" || typeof data.status !== "string") return null;
    if (typeof data.expires_at !== "string") return null;
    if (data.created_at != null && typeof data.created_at !== "string") return null;
    return {
        id: data.id,
        email: data.email,
        role: data.role,
        status: data.status,
        expires_at: data.expires_at,
        created_at: typeof data.created_at === "string" ? data.created_at : null,
    };
}

export function parseOrgProfessionalInvitation(data: unknown): OrgProfessionalInvitation | null {
    const pending = readPending(data);
    if (pending == null || !isRecord(data)) return null;
    if (typeof data.organization_id !== "number" || !Number.isInteger(data.organization_id)) return null;
    if (data.magic_link != null && typeof data.magic_link !== "string") return null;
    return {
        id: pending.id,
        email: pending.email,
        role: pending.role,
        status: pending.status,
        organization_id: data.organization_id,
        expires_at: pending.expires_at,
        magic_link: typeof data.magic_link === "string" ? data.magic_link : null,
    };
}

/** PATCH /organizations/{id}/members/{user_id}. Solo hace falta el puesto guardado. */
export function parseMemberRoleSaved(
    data: unknown,
): { user_id: number; role: OrgProfessionalRole } | null {
    if (!isRecord(data)) return null;
    if (typeof data.user_id !== "number" || !Number.isInteger(data.user_id) || data.user_id <= 0) {
        return null;
    }
    if (data.role !== "org_owner" && data.role !== "org_manager" && data.role !== "trainer") return null;
    return { user_id: data.user_id, role: data.role };
}

export function parseOrgProfessionalInvitations(
    data: unknown,
): OrgProfessionalInvitationPending[] | null {
    if (!Array.isArray(data)) return null;
    const rows: OrgProfessionalInvitationPending[] = [];
    for (const item of data) {
        const row = readPending(item);
        if (row == null) return null;
        rows.push(row);
    }
    return rows;
}
