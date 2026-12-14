/**
 * OrgUserContextMenu.test.tsx — Cambio de contexto y crear empresa desde navbar.
 *
 * Contexto: N1. Sustituye escenarios de OrgContextMenu.test.tsx.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { OrgUserContextMenu } from "../OrgUserContextMenu";

function org(overrides: Partial<OrganizationWithRoleOut> = {}): OrganizationWithRoleOut {
    return {
        id: 14,
        name: "QA Centro Portal",
        slug: "qa-centro-portal",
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

vi.mock("@/hooks/organization/useOrgContextSwitch", () => ({
    useOrgContextSwitch: () => ({
        enabled: true,
        organizations: [org()],
        activeOrgId: 14,
        switching: false,
        creating: false,
        switchError: null,
        createError: null,
        listError: null,
        clearCreateError: vi.fn(),
        enter: vi.fn().mockResolvedValue(true),
        create: vi.fn().mockResolvedValue(true),
    }),
}));

describe("OrgUserContextMenu", () => {
    it("lista el contexto activo y Crear empresa", () => {
        const anchorRef = { current: document.createElement("button") };
        render(
            <OrgUserContextMenu open onClose={vi.fn()} anchorRef={anchorRef} />,
        );
        expect(screen.getByRole("menuitem", { name: "QA Centro Portal · Administrador" })).toBeInTheDocument();
        expect(screen.getByRole("menuitem", { name: "Crear otra empresa" })).toBeInTheDocument();
    });

    it("abre modal de alta al pulsar Crear otra empresa", async () => {
        const user = userEvent.setup();
        const anchorRef = { current: document.createElement("button") };
        render(
            <OrgUserContextMenu open onClose={vi.fn()} anchorRef={anchorRef} />,
        );
        await user.click(screen.getByRole("menuitem", { name: "Crear otra empresa" }));
        expect(screen.getByRole("button", { name: "Crear empresa" })).toBeInTheDocument();
    });
});