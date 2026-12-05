/**
 * OrgPortalGuard.test.tsx — U1. La ruta aplica la misma decisión que el contrato.
 * Contexto: F1-P5b. El hook de orgs se sustituye para no depender del selector
 * mockeado de RTK Query. El rol sigue saliendo del estado de auth del test.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { setMockLocation } from "@/test-utils/mocks/reactRouterMocks";
import { clearReduxMocks, setMockAuthState } from "@/test-utils/mocks/reactReduxMocks";
import { OrgPortalGuard } from "../OrgPortalGuard";

const orgQuery = vi.hoisted(() => ({
    current: {
        data: undefined as OrganizationWithRoleOut[] | undefined,
        isError: false,
        error: undefined as unknown,
        refetch: () => undefined,
    },
}));

vi.mock("@nexia/shared", async () => {
    const actual = await vi.importActual<typeof import("@nexia/shared")>("@nexia/shared");
    return {
        ...actual,
        useGetMyOrganizationsQuery: () => orgQuery.current,
    };
});

function company(): OrganizationWithRoleOut {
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
        coaches_clients: false,
        coaching_offer_dismissed: false,
        has_own_clients: false,
        access_all_gyms: true,
        sole_active_gym_id: null,
    };
}

function renderGuard(path: string) {
    setMockLocation(path);
    return render(
        <Routes>
            <Route path="/dashboard/org" element={<OrgPortalGuard />}>
                <Route index element={<p>Portal</p>} />
                <Route path="clients" element={<p>Clientes</p>} />
                <Route path="settings" element={<p>Ajustes</p>} />
            </Route>
        </Routes>,
        { initialEntries: [path] },
    );
}

describe("OrgPortalGuard", () => {
    afterEach(() => {
        orgQuery.current = { data: undefined, isError: false, error: undefined, refetch: () => undefined };
        clearReduxMocks();
        setMockLocation("/");
    });

    it("un entrenador que abre la url vuelve a su dashboard", () => {
        orgQuery.current.data = [company()];
        setMockAuthState({ orgRole: "trainer", activeOrgId: 14 });
        renderGuard("/dashboard/org");
        expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/dashboard");
        expect(screen.queryByText("Portal")).not.toBeInTheDocument();
    });

    it("un atleta que abre la url vuelve a su dashboard", () => {
        setMockAuthState({ orgRole: "client", activeOrgId: 14 });
        renderGuard("/dashboard/org");
        expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/dashboard");
    });

    it("el dueño de la empresa ve el portal", () => {
        orgQuery.current.data = [company()];
        setMockAuthState({ orgRole: "org_owner", activeOrgId: 14 });
        renderGuard("/dashboard/org");
        expect(screen.getByText("Portal")).toBeInTheDocument();
        expect(screen.queryByTestId("navigate")).not.toBeInTheDocument();
    });

    it("el gerente no entra en ajustes", () => {
        orgQuery.current.data = [company()];
        setMockAuthState({ orgRole: "org_manager", activeOrgId: 14 });
        renderGuard("/dashboard/org/settings");
        expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/dashboard/org");
        expect(screen.queryByText("Ajustes")).not.toBeInTheDocument();
    });
});
