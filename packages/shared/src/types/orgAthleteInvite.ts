/**
 * orgAthleteInvite.ts — Alta de atleta hecha por la empresa.
 * Contexto: POST /organizations/{id}/athlete-invitations. El entrenador puede
 * ir vacío: el cliente entra en la empresa y la cola lo marca sin entrenador.
 * Notas de mantenimiento: en desarrollo la respuesta trae el enlace. En un
 * despliegue ese campo llega nulo y el correo es el canal.
 * @author Frontend
 * @since 2026-12-03
 */

export interface OrgAthleteInvitationCreate {
    nombre: string;
    apellidos: string;
    email: string;
}

export interface OrgAthleteInvitation {
    id: number;
    client_profile_id: number | null;
    email: string;
    nombre: string | null;
    status: string;
    expires_at: string;
    created_at: string;
    magic_link: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function parseOrgAthleteInvitation(data: unknown): OrgAthleteInvitation | null {
    if (!isRecord(data)) return null;
    if (typeof data.id !== "number" || !Number.isInteger(data.id) || data.id <= 0) return null;
    if (typeof data.email !== "string" || data.email.length === 0) return null;
    if (typeof data.status !== "string") return null;
    if (typeof data.expires_at !== "string" || typeof data.created_at !== "string") return null;
    if (data.nombre != null && typeof data.nombre !== "string") return null;
    if (data.magic_link != null && typeof data.magic_link !== "string") return null;
    if (
        data.client_profile_id != null &&
        (typeof data.client_profile_id !== "number" || !Number.isInteger(data.client_profile_id))
    ) {
        return null;
    }
    return {
        id: data.id,
        client_profile_id: typeof data.client_profile_id === "number" ? data.client_profile_id : null,
        email: data.email,
        nombre: typeof data.nombre === "string" ? data.nombre : null,
        status: data.status,
        expires_at: data.expires_at,
        created_at: data.created_at,
        magic_link: typeof data.magic_link === "string" ? data.magic_link : null,
    };
}
