/**
 * useOrgPortalNavModel.test.ts — Modo empresa | centro y matching de rutas (N2B).
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { describe, expect, it } from "vitest";
import {
    canAccessCompanyShell,
    centerPathForSection,
    companyPathForSection,
    isCenterOnlyAccount,
    isOrgCenterNavItemActive,
    isOrgCentersGroupActive,
    isOrgCompanyNavItemActive,
    isOrgCenterLinkActive,
    isOrgCompanyLinkActive,
    navShellModeFromPathname,
    resolveCenterOnlyRedirectPathname,
    showCentersDisclosure,
} from "../useOrgPortalNavModel";

const OWNER = { orgRole: "org_owner" as const, accessAllGyms: false, visibleGymCount: 1 };
const RITA = { orgRole: "org_manager" as const, accessAllGyms: false, visibleGymCount: 1 };
const LIMITED_TWO = { orgRole: "org_manager" as const, accessAllGyms: false, visibleGymCount: 2 };
const ADMIN_WIDE = { orgRole: "org_manager" as const, accessAllGyms: true, visibleGymCount: 1 };

describe("navShellModeFromPathname", () => {
    it("distingue empresa y centro", () => {
        expect(navShellModeFromPathname("/dashboard/org/clients")).toBe("company");
        expect(navShellModeFromPathname("/dashboard/org/centros/47/clients")).toBe("center");
    });
});

describe("canAccessCompanyShell / isCenterOnlyAccount", () => {
    it("owner con un centro sigue en modo empresa", () => {
        expect(canAccessCompanyShell(OWNER)).toBe(true);
        expect(isCenterOnlyAccount(OWNER)).toBe(false);
    });

    it("Rita: un centro visible sin alcance empresa", () => {
        expect(canAccessCompanyShell(RITA)).toBe(false);
        expect(isCenterOnlyAccount(RITA)).toBe(true);
    });

    it("responsable con dos centros visibles: empresa acotada", () => {
        expect(canAccessCompanyShell(LIMITED_TWO)).toBe(true);
        expect(isCenterOnlyAccount(LIMITED_TWO)).toBe(false);
    });

    it("access_all_gyms abre empresa aunque vea un gym", () => {
        expect(canAccessCompanyShell(ADMIN_WIDE)).toBe(true);
        expect(isCenterOnlyAccount(ADMIN_WIDE)).toBe(false);
    });
});

describe("showCentersDisclosure", () => {
    it("solo con al menos dos centros visibles", () => {
        expect(showCentersDisclosure(1)).toBe(false);
        expect(showCentersDisclosure(2)).toBe(true);
    });
});

describe("isOrgCompanyNavItemActive — una sola activa", () => {
    const cases: [string, "home" | "clients" | "team", boolean][] = [
        ["/dashboard/org", "home", true],
        ["/dashboard/org/clients", "clients", true],
        ["/dashboard/org/team", "team", true],
        ["/dashboard/org/clients", "home", false],
        ["/dashboard/org/centros/47/clients", "clients", false],
    ];

    it.each(cases)("%s → %s = %s", (pathname, section, expected) => {
        expect(isOrgCompanyNavItemActive(pathname, section)).toBe(expected);
    });
});

describe("isOrgCentersGroupActive", () => {
    it("marca la tabla de centros y no un centro abierto", () => {
        expect(isOrgCentersGroupActive("/dashboard/org/centros")).toBe(true);
        expect(isOrgCentersGroupActive("/dashboard/org/centros/47")).toBe(false);
        expect(isOrgCentersGroupActive("/dashboard/org/clients")).toBe(false);
    });
});

describe("isOrgCenterNavItemActive — una sola activa", () => {
    const gymId = 47;
    const cases: [string, "home" | "clients" | "team", boolean][] = [
        ["/dashboard/org/centros/47", "home", true],
        ["/dashboard/org/centros/47/clients", "home", false],
        ["/dashboard/org/centros/47/clients", "clients", true],
        ["/dashboard/org/centros/47/team", "team", true],
        ["/dashboard/org/centros/40/clients", "clients", false],
    ];

    it.each(cases)("%s → %s = %s", (pathname, section, expected) => {
        expect(isOrgCenterNavItemActive(pathname, gymId, section)).toBe(expected);
    });
});

describe("helpers de rutas", () => {
    it("expone paths empresa y centro", () => {
        expect(companyPathForSection("clients")).toBe("/dashboard/org/clients");
        expect(companyPathForSection("statistics")).toBe("/dashboard/org/estadisticas");
        expect(centerPathForSection(47, "clients")).toBe("/dashboard/org/centros/47/clients");
        expect(centerPathForSection(47, "statistics")).toBe("/dashboard/org/centros/47/estadisticas");
    });
});

describe("resolveCenterOnlyRedirectPathname", () => {
    it("redirige empresa a centro para Rita", () => {
        expect(
            resolveCenterOnlyRedirectPathname("/dashboard/org/clients", 45, RITA),
        ).toBe("/dashboard/org/centros/45/clients");
        expect(
            resolveCenterOnlyRedirectPathname("/dashboard/org/estadisticas", 45, RITA),
        ).toBe("/dashboard/org/centros/45/estadisticas");
    });

    it("no redirige owner", () => {
        expect(resolveCenterOnlyRedirectPathname("/dashboard/org", 40, OWNER)).toBeNull();
    });

    it("no redirige si ya está en centro", () => {
        expect(
            resolveCenterOnlyRedirectPathname("/dashboard/org/centros/45", 45, RITA),
        ).toBeNull();
    });
});

describe("compat legacy matchers", () => {
    it("isOrgCompanyLinkActive alinea con secciones", () => {
        expect(isOrgCompanyLinkActive("/dashboard/org/clients", "/dashboard/org/clients")).toBe(true);
        expect(
            isOrgCompanyLinkActive("/dashboard/org/centros/47/clients", "/dashboard/org/clients"),
        ).toBe(false);
    });

    it("isOrgCenterLinkActive no marca inicio en clients", () => {
        expect(
            isOrgCenterLinkActive(
                "/dashboard/org/centros/47/clients",
                "/dashboard/org/centros/47/clients",
            ),
        ).toBe(true);
        expect(
            isOrgCenterLinkActive(
                "/dashboard/org/centros/47/clients",
                "/dashboard/org/centros/47",
            ),
        ).toBe(false);
    });
});