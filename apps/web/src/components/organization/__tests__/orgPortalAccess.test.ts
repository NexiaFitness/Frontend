import { describe, expect, it } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";

import { companyPortalIsHome, resolveOrgPortalAccess } from "../orgPortalAccess";

function org(overrides: Partial<OrganizationWithRoleOut> = {}): OrganizationWithRoleOut {
    return {
        id: 14,
        name: "Nexia Box",
        slug: "nexia-box",
        description: null,
        logo_url: null,
        is_personal: false,
        subscription_tier: "free",
        subscription_expires_at: null,
        max_trainers: 5,
        max_clients: 50,
        billing_email: null,
        is_active: true,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
        org_role: "org_owner",
        ...overrides,
    };
}

const ready = {
    activeOrgId: 14,
    settings: false,
    organizations: [org()],
    organizationsError: false,
} as const;

describe("resolveOrgPortalAccess", () => {
    it("un entrenador de la empresa no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "trainer" })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("un atleta no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "client" })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("sin rol de org no entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: null })).toEqual({
            kind: "redirect",
            to: "/dashboard",
        });
    });

    it("el dueño de Mi espacio vuelve al dashboard del entrenador", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: [org({ is_personal: true })],
            }),
        ).toEqual({ kind: "redirect", to: "/dashboard" });
    });

    it("el dueño de una empresa entra", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_owner" })).toEqual({ kind: "allow" });
    });

    it("el gerente entra a clientes y no a ajustes", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_manager" })).toEqual({ kind: "allow" });
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_manager", settings: true })).toEqual({
            kind: "redirect",
            to: "/dashboard/org",
        });
    });

    it("el dueño entra a ajustes", () => {
        expect(resolveOrgPortalAccess({ ...ready, orgRole: "org_owner", settings: true })).toEqual({ kind: "allow" });
    });

    it("la casa del dueño de una empresa es el portal", () => {
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org()],
            }),
        ).toBe(true);
    });

    it("Mi espacio y el entrenador de la empresa se quedan en su panel", () => {
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org({ is_personal: true })],
            }),
        ).toBe(false);
        expect(
            companyPortalIsHome({
                userRole: "trainer",
                orgRole: "trainer",
                activeOrgId: 14,
                organizations: [org()],
            }),
        ).toBe(false);
    });

    it("espera a la lista antes de decidir si la org es una empresa", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: undefined,
            }),
        ).toEqual({ kind: "loading" });
    });

    it("un fallo de la lista no se disfraza de dashboard de entrenador", () => {
        expect(
            resolveOrgPortalAccess({
                ...ready,
                orgRole: "org_owner",
                organizations: undefined,
                organizationsError: true,
            }),
        ).toEqual({ kind: "error" });
    });
});
