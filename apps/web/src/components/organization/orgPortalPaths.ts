/**
 * orgPortalPaths.ts — Rutas del portal de empresa y ámbito por centro.
 */

const ORG_ROOT = "/dashboard/org";

export function orgCompanyHomePath(): string {
    return ORG_ROOT;
}

export function orgCompanyClientsPath(): string {
    return `${ORG_ROOT}/clients`;
}

export function orgCompanyClientPath(clientId: number): string {
    return `${ORG_ROOT}/clients/${clientId}`;
}

export function orgCenterClientPath(gymId: number, clientId: number): string {
    return `${ORG_ROOT}/centros/${gymId}/clients/${clientId}`;
}

export function orgClientDetailPath(gymId: number | null, clientId: number): string {
    if (gymId == null) return orgCompanyClientPath(clientId);
    return orgCenterClientPath(gymId, clientId);
}

/** `filters` son los de la lista: al cerrar la ficha, la lista sigue como estaba. */
export function orgClientPanelPath(
    gymId: number | null,
    clientId: number,
    filters?: URLSearchParams,
): string {
    const list = gymId == null ? orgCompanyClientsPath() : orgCenterClientsPath(gymId);
    const query = new URLSearchParams(filters);
    query.set("cliente", String(clientId));
    return `${list}?${query}`;
}

export function orgCompanyTeamPath(): string {
    return `${ORG_ROOT}/team`;
}

export function orgCompanyStatisticsPath(): string {
    return `${ORG_ROOT}/estadisticas`;
}

export function orgCompanyCentersPath(): string {
    return `${ORG_ROOT}/centros`;
}

export function orgCompanySettingsPath(): string {
    return `${ORG_ROOT}/settings`;
}

export function orgCenterHomePath(gymId: number): string {
    return `${ORG_ROOT}/centros/${gymId}`;
}

export function orgCenterClientsPath(gymId: number): string {
    return `${ORG_ROOT}/centros/${gymId}/clients`;
}

export function orgCenterTeamPath(gymId: number): string {
    return `${ORG_ROOT}/centros/${gymId}/team`;
}

export function orgCenterStatisticsPath(gymId: number): string {
    return `${ORG_ROOT}/centros/${gymId}/estadisticas`;
}

export function orgPortalPathForSection(
    section: "home" | "clients" | "team" | "statistics",
    gymId: number | null,
): string {
    if (gymId == null) {
        if (section === "clients") return orgCompanyClientsPath();
        if (section === "team") return orgCompanyTeamPath();
        if (section === "statistics") return orgCompanyStatisticsPath();
        return orgCompanyHomePath();
    }
    if (section === "clients") return orgCenterClientsPath(gymId);
    if (section === "team") return orgCenterTeamPath(gymId);
    if (section === "statistics") return orgCenterStatisticsPath(gymId);
    return orgCenterHomePath(gymId);
}

export function mapOrgNavPath(path: string, gymId: number | null): string {
    if (gymId == null) return path;
    if (path === ORG_ROOT || path === `${ORG_ROOT}/`) return orgCenterHomePath(gymId);
    if (path === orgCompanyClientsPath()) return orgCenterClientsPath(gymId);
    if (path === orgCompanyTeamPath()) return orgCenterTeamPath(gymId);
    if (path === orgCompanyStatisticsPath()) return orgCenterStatisticsPath(gymId);
    return path;
}

export function parseOrgCenterGymId(pathname: string): number | null {
    const match = /^\/dashboard\/org\/centros\/(\d+)(?:\/|$)/.exec(pathname);
    if (match == null) return null;
    const id = Number(match[1]);
    return Number.isInteger(id) && id > 0 ? id : null;
}