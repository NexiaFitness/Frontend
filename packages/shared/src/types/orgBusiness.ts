/**
 * orgBusiness.ts — Alta de empresa con la sesión ya abierta.
 * Contexto: POST /organizations/business. La sede nace con el mismo nombre.
 * El cambio de sesión lo hace quien llama, con switch-org.
 * Notas de mantenimiento: no pide si la persona entrena. Eso no es de este alta.
 * @author Frontend
 * @since 2026-12-03
 */

export interface BusinessOrganizationCreated {
    id: number;
    name: string;
    slug: string;
    is_personal: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export function parseBusinessOrganizationCreated(data: unknown): BusinessOrganizationCreated | null {
    if (!isRecord(data)) return null;
    if (typeof data.id !== "number" || !Number.isInteger(data.id) || data.id <= 0) return null;
    if (typeof data.name !== "string" || data.name.length === 0) return null;
    if (typeof data.slug !== "string" || data.slug.length === 0) return null;
    if (typeof data.is_personal !== "boolean") return null;
    return {
        id: data.id,
        name: data.name,
        slug: data.slug,
        is_personal: data.is_personal,
    };
}
