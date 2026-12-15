/**
 * navigationByRole.ts — Configuración centralizada de navegación por rol
 *
 * Contexto:
 * - Fuente única de verdad para menús del dashboard (sidebar, navbar drawer).
 * - Cada rol tiene menuItems, headerTitle y footerSubtitle.
 * - Iconos lucide-react por item.
 *
 * Notas de mantenimiento:
 * - Solo incluir rutas existentes en App.tsx.
 * - Admin: Dashboard, Usuarios, Ejercicios, Taxonomías, Tests físicos, Operaciones, Organización, Mi cuenta (G1).
 * - Empresa: Inicio, Clientes, Equipo, Estadísticas y Ajustes. Solo dueño o gerente de una org que no es «Mi espacio».
 *
 * @author Frontend Team
 * @since v5.0.0 - Nexia Sparkle Flow (Fase 2a)
 */

import type { LucideIcon } from "lucide-react";
import {
    LayoutDashboard,
    Users,
    Calendar,
    ClipboardList,
    Dumbbell,
    User,
    BarChart3,
    Play,
    CalendarDays,
    MessageSquare,
    Settings2,
    Settings,
    Tags,
    Activity,
    Building2,
    Contact,
} from "lucide-react";
import type { OrgRole } from "@nexia/shared";

export interface NavigationItem {
    label: string;
    path: string;
    icon: LucideIcon;
    section?: string;
}

export interface RoleNavigation {
    menuItems: NavigationItem[];
    headerTitle: string;
    footerSubtitle: string;
}

const TRAINER_NAV: RoleNavigation = {
    headerTitle: "Dashboard",
    footerSubtitle: "Entrenador",
    menuItems: [
        { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { label: "Clientes", path: "/dashboard/clients", icon: Users },
        { label: "Planificación", path: "/dashboard/training-plans", icon: ClipboardList },
        { label: "Agenda", path: "/dashboard/scheduling", icon: Calendar },
        { label: "Sesiones", path: "/dashboard/sessions", icon: Play },
        { label: "Ejercicios", path: "/dashboard/exercises", icon: Dumbbell },
        { label: "Analítica", path: "/dashboard/reports/generate", icon: BarChart3 },
        { label: "Mi cuenta", path: "/dashboard/account", icon: User },
    ],
};

const ADMIN_NAV: RoleNavigation = {
    headerTitle: "Administración",
    footerSubtitle: "Administrador",
    menuItems: [
        { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { label: "Usuarios", path: "/dashboard/admin/users", icon: Users },
        { label: "Ejercicios", path: "/dashboard/admin/catalog", icon: Dumbbell },
        { label: "Taxonomías", path: "/dashboard/admin/taxonomies", icon: Tags },
        { label: "Tests físicos", path: "/dashboard/admin/physical-tests", icon: Activity },
        { label: "Operaciones", path: "/dashboard/admin/operations/audit", icon: Settings2 },
        { label: "Organización", path: "/dashboard/admin/organizations", icon: Building2 },
        { label: "Mi cuenta", path: "/dashboard/account", icon: User },
    ],
};

const ATHLETE_NAV: RoleNavigation = {
    headerTitle: "Mi Entrenamiento",
    footerSubtitle: "Atleta",
    menuItems: [
        { label: "Inicio", path: "/dashboard", icon: LayoutDashboard },
        { label: "Mi agenda", path: "/dashboard/agenda", icon: CalendarDays },
        { label: "Mis sesiones", path: "/dashboard/sessions", icon: Play },
        { label: "Feedback", path: "/dashboard/feedback", icon: MessageSquare },
        { label: "Mi plan", path: "/dashboard/my-plan", icon: ClipboardList },
        { label: "Mi cuenta", path: "/dashboard/account", icon: User },
    ],
};

export const ORG_PORTAL_MENU: NavigationItem[] = [
    { label: "Inicio", path: "/dashboard/org", icon: LayoutDashboard },
    { label: "Clientes", path: "/dashboard/org/clients", icon: Users },
    { label: "Equipo", path: "/dashboard/org/team", icon: Contact },
    { label: "Estadísticas", path: "/dashboard/org/estadisticas", icon: BarChart3 },
];

export const ORG_PORTAL_SETTINGS: NavigationItem = {
    label: "Ajustes",
    path: "/dashboard/org/settings",
    icon: Settings,
};

export const ORG_OWN_WORK: NavigationItem[] = [
    { label: "Mis clientes", path: "/dashboard/clients", icon: Users, section: "Mi trabajo" },
    { label: "Planificación", path: "/dashboard/training-plans", icon: ClipboardList, section: "Mi trabajo" },
    { label: "Agenda", path: "/dashboard/scheduling", icon: Calendar, section: "Mi trabajo" },
    { label: "Sesiones", path: "/dashboard/sessions", icon: Play, section: "Mi trabajo" },
];

/**
 * Menú del dashboard. La empresa sustituye al de entrenador solo si la org
 * activa no es personal y el token es de dueño o gerente.
 */
export function resolveDashboardNavigation(input: {
    userRole: string | undefined;
    orgRole: OrgRole | null;
    activeOrgIsCompany: boolean;
    hasOwnClients?: boolean;
}): RoleNavigation {
    if (input.userRole === "admin") return ADMIN_NAV;
    if (input.userRole === "athlete") return ATHLETE_NAV;
    if (
        input.userRole === "trainer" &&
        input.activeOrgIsCompany &&
        (input.orgRole === "org_owner" || input.orgRole === "org_manager")
    ) {
        const menuItems =
            input.orgRole === "org_owner" ? [...ORG_PORTAL_MENU, ORG_PORTAL_SETTINGS] : [...ORG_PORTAL_MENU];
        if (input.hasOwnClients) menuItems.push(...ORG_OWN_WORK);
        return {
            headerTitle: "Empresa",
            footerSubtitle: input.orgRole === "org_owner" ? "Administrador" : "Responsable de centro",
            menuItems,
        };
    }
    return getNavigationForRole(input.userRole);
}

/**
 * Devuelve la configuración de navegación según el rol del usuario.
 */
export function getNavigationForRole(role: string | undefined): RoleNavigation {
    switch (role) {
        case "admin":
            return ADMIN_NAV;
        case "trainer":
            return TRAINER_NAV;
        case "athlete":
            return ATHLETE_NAV;
        default:
            return TRAINER_NAV;
    }
}

/** Re-export para compatibilidad con trainerNavigation.ts */
export const TRAINER_MENU_ITEMS = TRAINER_NAV.menuItems.map(({ label, path }) => ({ label, path }));
