/**
 * trainerClientsListRedirect.test.ts — /dashboard/clients en contexto empresa.
 */

import { describe, expect, it } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { resolveTrainerClientsListRedirect } from "../trainerClientsListRedirect";

function org(overrides: Partial<OrganizationWithRoleOut> = {}): OrganizationWithRoleOut {
    return {
        id: 58,
        name: "QA Cambio contexto",
        slug: "qa-cambio",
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
        coaches_clients: false,
        coaching_offer_dismissed: false,
        has_own_clients: false,
        access_all_gyms: true,
        sole_active_gym_id: null,
        ...overrides,
    };
}

describe("resolveTrainerClientsListRedirect", () => {
    it("el dueño sin clientes propios va a la lista de la empresa", () => {
        expect(
            resolveTrainerClientsListRedirect({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 58,
                organizations: [org()],
                gyms: [{ id: 1 }],
            }),
        ).toEqual({ kind: "redirect", to: "/dashboard/org/clients" });
    });

    it("el dueño con clientes propios se queda en Mis clientes", () => {
        expect(
            resolveTrainerClientsListRedirect({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 58,
                organizations: [org({ has_own_clients: true })],
                gyms: [{ id: 1 }],
            }),
        ).toEqual({ kind: "stay" });
    });

    it("el entrenador de la empresa se queda en su roster", () => {
        expect(
            resolveTrainerClientsListRedirect({
                userRole: "trainer",
                orgRole: "trainer",
                activeOrgId: 39,
                organizations: [org({ id: 39, org_role: "trainer", has_own_clients: true })],
                gyms: [{ id: 1 }],
            }),
        ).toEqual({ kind: "stay" });
    });

    it("el gerente de un solo centro va a los clientes de ese centro", () => {
        expect(
            resolveTrainerClientsListRedirect({
                userRole: "trainer",
                orgRole: "org_manager",
                activeOrgId: 58,
                organizations: [org({ org_role: "org_manager", access_all_gyms: false })],
                gyms: [{ id: 83 }],
            }),
        ).toEqual({ kind: "redirect", to: "/dashboard/org/centros/83/clients" });
    });

    it("Mi espacio no redirige", () => {
        expect(
            resolveTrainerClientsListRedirect({
                userRole: "trainer",
                orgRole: "org_owner",
                activeOrgId: 14,
                organizations: [org({ id: 14, is_personal: true, has_own_clients: true })],
                gyms: undefined,
            }),
        ).toEqual({ kind: "stay" });
    });
});
