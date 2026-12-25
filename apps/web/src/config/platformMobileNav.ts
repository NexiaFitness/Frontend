/**
 * platformMobileNav.ts — Destinos de la barra inferior y de «Más» (entrenador y empresa).
 * Contexto: bajo lg el shell móvil sustituye hamburguesa y drawer. Escritorio sigue con sidebar.
 * Notas de mantenimiento: las rutas salen de navigationByRole y orgPortalPaths. Admin no entra aquí.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { LucideIcon } from "lucide-react";
import {
    BarChart3,
    Building2,
    Calendar,
    ClipboardList,
    Contact,
    Dumbbell,
    LayoutDashboard,
    MapPin,
    Play,
    Settings,
    User,
    Users,
} from "lucide-react";
import type { OrgRole } from "@nexia/shared";
import {
    ORG_OWN_WORK,
    TRAINER_MENU_ITEMS,
} from "@/config/navigationByRole";
import {
    orgCompanyCentersPath,
    orgCompanySettingsPath,
    orgPortalPathForSection,
} from "@/components/organization/orgPortalPaths";

export interface PlatformMobileNavLink {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
    section?: string;
}

export interface PlatformMobileNavModel {
    primary: PlatformMobileNavLink[];
    more: PlatformMobileNavLink[];
    ariaLabel: string;
}

const TRAINER_PRIMARY: PlatformMobileNavLink[] = [
    { to: "/dashboard", label: "Inicio", icon: LayoutDashboard, end: true },
    { to: "/dashboard/clients", label: "Clientes", icon: Users },
    { to: "/dashboard/scheduling", label: "Agenda", icon: Calendar },
    { to: "/dashboard/sessions", label: "Sesiones", icon: Play },
];

const TRAINER_MORE: PlatformMobileNavLink[] = [
    { to: "/dashboard/training-plans", label: "Planificación", icon: ClipboardList },
    { to: "/dashboard/exercises", label: "Ejercicios", icon: Dumbbell },
    { to: "/dashboard/reports/generate", label: "Analítica", icon: BarChart3 },
    { to: "/dashboard/account", label: "Mi cuenta", icon: User },
];

export function isTrainerSessionsPath(pathname: string): boolean {
    return (
        pathname === "/dashboard/sessions" ||
        pathname.startsWith("/dashboard/sessions/") ||
        pathname.startsWith("/dashboard/session-programming") ||
        pathname.startsWith("/dashboard/standalone-sessions")
    );
}

export function isPlatformNavPathActive(pathname: string, item: PlatformMobileNavLink): boolean {
    if (item.to === "/dashboard/sessions") {
        return isTrainerSessionsPath(pathname);
    }
    if (item.end || item.to === "/dashboard" || item.to === "/dashboard/org") {
        return pathname === item.to || pathname === `${item.to}/`;
    }
    return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

export function isPlatformMorePathActive(pathname: string, more: PlatformMobileNavLink[]): boolean {
    return more.some((item) => isPlatformNavPathActive(pathname, item));
}

export function resolveTrainerMobileNav(): PlatformMobileNavModel {
    return {
        primary: TRAINER_PRIMARY,
        more: TRAINER_MORE,
        ariaLabel: "Navegación principal entrenador",
    };
}

export function resolveOrgMobileNav(input: {
    gymId: number | null;
    orgRole: OrgRole | null;
    showCenters: boolean;
    showOwnWork: boolean;
    showBackToCompany: boolean;
}): PlatformMobileNavModel {
    const gymId = input.gymId;
    const primary: PlatformMobileNavLink[] = [
        { to: orgPortalPathForSection("home", gymId), label: "Inicio", icon: LayoutDashboard, end: true },
        { to: orgPortalPathForSection("clients", gymId), label: "Clientes", icon: Users },
        { to: orgPortalPathForSection("team", gymId), label: "Equipo", icon: Contact },
        { to: orgPortalPathForSection("statistics", gymId), label: "Datos", icon: BarChart3 },
    ];

    const more: PlatformMobileNavLink[] = [];
    if (input.showBackToCompany) {
        more.push({
            to: orgPortalPathForSection("home", null),
            label: "Toda la empresa",
            icon: Building2,
            section: "Empresa",
        });
    }
    if (input.showCenters && gymId == null) {
        more.push({
            to: orgCompanyCentersPath(),
            label: "Centros",
            icon: MapPin,
            section: "Empresa",
        });
    }
    if (input.orgRole === "org_owner" && gymId == null) {
        more.push({
            to: orgCompanySettingsPath(),
            label: "Ajustes",
            icon: Settings,
            section: "Empresa",
        });
    }
    if (input.showOwnWork) {
        for (const item of ORG_OWN_WORK) {
            more.push({
                to: item.path,
                label: item.label,
                icon: item.icon,
                section: "Mi trabajo",
            });
        }
    }
    more.push({ to: "/dashboard/account", label: "Mi cuenta", icon: User, section: "Cuenta" });

    return {
        primary,
        more,
        ariaLabel: "Navegación principal empresa",
    };
}

/** Comprueba que el menú de escritorio del entrenador sigue cubierto por barra + Más. */
export function trainerDesktopPathsCoveredByMobileNav(): boolean {
    const mobile = new Set(
        [...TRAINER_PRIMARY, ...TRAINER_MORE].map((item) => item.to),
    );
    return TRAINER_MENU_ITEMS.every((item) => mobile.has(item.path));
}
