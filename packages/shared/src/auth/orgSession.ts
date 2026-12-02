/**
 * orgSession.ts — Org activa dentro del access token y atajo del dispositivo.
 * Contexto: P1b escribe active_org_id y org_role en el JWT. El cuerpo de
 * login y de GET /auth/me no los traen. El id guardado en el aparato solo
 * sirve para un login nuevo; la sesión del servidor manda.
 * Notas de mantenimiento: no verificar la firma aquí. El backend la exige
 * en cada petición. Este módulo no llama a la red.
 * @author Frontend
 * @since v6.3.0
 */

import { parseOrgRole, type OrgRole } from "../types/organization";

/** Acción que baseApi dispara tras un POST /auth/refresh correcto. */
export const SESSION_ORG_SYNCED = "auth/sessionOrgSynced";

export interface SessionOrgClaims {
    activeOrgId: number | null;
    orgRole: OrgRole | null;
}

export interface SessionOrgSyncedPayload extends SessionOrgClaims {
    token: string | null;
}

export type DeviceOrgDecision = "skip" | "switch" | "keep" | "drop";

const EMPTY_CLAIMS: SessionOrgClaims = { activeOrgId: null, orgRole: null };

function decodeBase64Url(segment: string): string {
    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.length % 4 === 0 ? base64 : base64 + "=".repeat(4 - (base64.length % 4));
    const binary = globalThis.atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

/** Lee la org de la sesión desde el payload del access token. Token raro → sin org. */
export function readAccessTokenOrgClaims(token: string | null | undefined): SessionOrgClaims {
    if (!token) return EMPTY_CLAIMS;
    const segment = token.split(".")[1];
    if (!segment) return EMPTY_CLAIMS;
    try {
        const parsed: unknown = JSON.parse(decodeBase64Url(segment));
        if (!parsed || typeof parsed !== "object") return EMPTY_CLAIMS;
        const payload = parsed as { active_org_id?: unknown; org_role?: unknown };
        const activeOrgId =
            typeof payload.active_org_id === "number" && Number.isInteger(payload.active_org_id)
                ? payload.active_org_id
                : null;
        return { activeOrgId, orgRole: parseOrgRole(payload.org_role) };
    } catch {
        return EMPTY_CLAIMS;
    }
}

/** Id positivo guardado como texto. Cualquier otra cosa no es un atajo. */
export function parseRememberedOrgId(raw: string | null | undefined): number | null {
    if (raw == null) return null;
    const trimmed = raw.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const id = Number(trimmed);
    if (!Number.isSafeInteger(id) || id <= 0) return null;
    return id;
}

/**
 * Qué hacer con el id recordado en un login nuevo.
 * Una sola membresía no dispara switch-org. Una membresía que ya no está
 * se descarta. Varias, y el id sigue activo y no es la org de esta sesión: se cambia.
 */
export function decideDeviceOrgSwitch(input: {
    rememberedOrgId: number | null;
    membershipOrgIds: readonly number[];
    sessionOrgId: number | null;
}): DeviceOrgDecision {
    const { rememberedOrgId, membershipOrgIds, sessionOrgId } = input;
    if (rememberedOrgId == null) return "skip";
    const stillMember = membershipOrgIds.includes(rememberedOrgId);
    if (!stillMember) return "drop";
    if (membershipOrgIds.length <= 1) return "keep";
    if (rememberedOrgId === sessionOrgId) return "keep";
    return "switch";
}
