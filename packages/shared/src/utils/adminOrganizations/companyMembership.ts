/**
 * companyMembership.ts — Cuándo el admin puede quitar un puesto de empresa.
 *
 * El espacio personal no es una empresa. Un puesto ya inactivo no se vuelve
 * a quitar. Suspender la cuenta no entra aquí: no desactiva la membresía.
 */

export function canRemoveCompanyMembership(
    org: { is_personal: boolean },
    member: { is_active: boolean }
): boolean {
    return !org.is_personal && member.is_active;
}
