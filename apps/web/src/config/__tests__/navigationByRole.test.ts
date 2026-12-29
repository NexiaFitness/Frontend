import { describe, expect, it } from "vitest";

import { getNavigationForRole, resolveDashboardNavigation } from "../navigationByRole";

describe("getNavigationForRole", () => {
    it("usa roles en español, no Professional Trainer / Athlete / System Administrator", () => {
        expect(getNavigationForRole("trainer").footerSubtitle).toBe("Entrenador");
        expect(getNavigationForRole("athlete").footerSubtitle).toBe("Atleta");
        expect(getNavigationForRole("admin").footerSubtitle).toBe("Administrador");
        expect(getNavigationForRole("admin").headerTitle).toBe("Administración");
    });

    it.each(["trainer", "admin", "athlete"])("la portada de %s se llama Inicio, como en móvil", (role) => {
        const [home] = getNavigationForRole(role).menuItems;
        expect(home).toMatchObject({ label: "Inicio", path: "/dashboard" });
    });
});

describe("resolveDashboardNavigation", () => {
    it("el dueño de una empresa ve Inicio, Clientes, Equipo, Estadísticas y Ajustes", () => {
        const nav = resolveDashboardNavigation({
            userRole: "trainer",
            orgRole: "org_owner",
            activeOrgIsCompany: true,
        });
        expect(nav.menuItems.map((item) => item.label)).toEqual([
            "Inicio",
            "Clientes",
            "Equipo",
            "Estadísticas",
            "Ajustes",
        ]);
        expect(nav.menuItems.map((item) => item.path)).toEqual([
            "/dashboard/org",
            "/dashboard/org/clients",
            "/dashboard/org/team",
            "/dashboard/org/estadisticas",
            "/dashboard/org/settings",
        ]);
        expect(nav.footerSubtitle).toBe("Administrador");
    });

    it("el gerente ve portal sin Ajustes (sí Estadísticas)", () => {
        const nav = resolveDashboardNavigation({
            userRole: "trainer",
            orgRole: "org_manager",
            activeOrgIsCompany: true,
        });
        expect(nav.menuItems.map((item) => item.label)).toEqual([
            "Inicio",
            "Clientes",
            "Equipo",
            "Estadísticas",
        ]);
        expect(nav.menuItems.map((item) => item.path)).toEqual([
            "/dashboard/org",
            "/dashboard/org/clients",
            "/dashboard/org/team",
            "/dashboard/org/estadisticas",
        ]);
        expect(nav.footerSubtitle).toBe("Responsable de centro");
    });

    it("el entrenador de la empresa sigue con su menú", () => {
        const nav = resolveDashboardNavigation({
            userRole: "trainer",
            orgRole: "trainer",
            activeOrgIsCompany: true,
        });
        expect(nav.menuItems.map((item) => item.path)).toEqual(
            getNavigationForRole("trainer").menuItems.map((item) => item.path),
        );
    });

    it("Mi trabajo entra cuando tiene clientes propios en la empresa", () => {
        const nav = resolveDashboardNavigation({
            userRole: "trainer",
            orgRole: "org_owner",
            activeOrgIsCompany: true,
            hasOwnClients: true,
        });
        expect(nav.menuItems.map((item) => item.label)).toEqual([
            "Inicio",
            "Clientes",
            "Equipo",
            "Estadísticas",
            "Ajustes",
            "Mis clientes",
            "Planificación",
            "Agenda",
            "Sesiones",
        ]);
        expect(nav.menuItems.filter((item) => item.section === "Mi trabajo")).toHaveLength(4);
    });

    it("Mi espacio no cambia el menú del entrenador", () => {
        const nav = resolveDashboardNavigation({
            userRole: "trainer",
            orgRole: "org_owner",
            activeOrgIsCompany: false,
        });
        expect(nav.headerTitle).toBe("Inicio");
    });
});
