/**
 * platformMobileNav.test.ts — Barra + Más cubren los destinos de escritorio.
 */

import { describe, expect, it } from "vitest";
import {
    isPlatformMorePathActive,
    isPlatformNavPathActive,
    isTrainerSessionsPath,
    resolveOrgMobileNav,
    resolveTrainerMobileNav,
    trainerDesktopPathsCoveredByMobileNav,
} from "../platformMobileNav";

describe("platformMobileNav", () => {
    it("el entrenador tiene 4 destinos y Más con el resto del menú de escritorio", () => {
        const nav = resolveTrainerMobileNav();
        expect(nav.primary.map((item) => item.label)).toEqual([
            "Inicio",
            "Clientes",
            "Agenda",
            "Sesiones",
        ]);
        expect(nav.more.map((item) => item.label)).toEqual([
            "Planificación",
            "Ejercicios",
            "Analítica",
            "Mi cuenta",
        ]);
        expect(trainerDesktopPathsCoveredByMobileNav()).toBe(true);
    });

    it("marca Sesiones también en programación y sesiones sueltas", () => {
        expect(isTrainerSessionsPath("/dashboard/session-programming/new")).toBe(true);
        expect(isTrainerSessionsPath("/dashboard/standalone-sessions/3")).toBe(true);
        const sessions = resolveTrainerMobileNav().primary.find((item) => item.label === "Sesiones");
        expect(sessions).toBeDefined();
        if (sessions == null) return;
        expect(isPlatformNavPathActive("/dashboard/session-programming", sessions)).toBe(true);
    });

    it("la empresa usa Datos y deja Centros y Ajustes en Más", () => {
        const nav = resolveOrgMobileNav({
            gymId: null,
            orgRole: "org_owner",
            showCenters: true,
            showOwnWork: false,
            showBackToCompany: false,
        });
        expect(nav.primary.map((item) => item.label)).toEqual([
            "Inicio",
            "Clientes",
            "Equipo",
            "Datos",
        ]);
        expect(nav.more.map((item) => item.label)).toEqual(["Centros", "Ajustes", "Mi cuenta"]);
        expect(isPlatformMorePathActive("/dashboard/org/settings", nav.more)).toBe(true);
    });

    it("en un centro la barra apunta a las rutas del centro", () => {
        const nav = resolveOrgMobileNav({
            gymId: 83,
            orgRole: "org_manager",
            showCenters: false,
            showOwnWork: false,
            showBackToCompany: true,
        });
        expect(nav.primary[0]?.to).toBe("/dashboard/org/centros/83");
        expect(nav.primary[1]?.to).toBe("/dashboard/org/centros/83/clients");
        expect(nav.more.map((item) => item.label)).toEqual(["Toda la empresa", "Mi cuenta"]);
    });
});
