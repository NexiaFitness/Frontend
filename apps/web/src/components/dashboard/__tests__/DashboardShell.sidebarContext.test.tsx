/**
 * DashboardShell.sidebarContext.test.tsx — sidebarContext en contexto Empresa.
 *
 * Contexto: el shell marca el aside cuando la org activa es empresa (o ruta org
 * mientras carga /organizations/me). Sigue el patrón de OrgPortalGuard.test.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import type { OrganizationWithRoleOut } from "@nexia/shared";
import { render, screen } from "@/test-utils/render";
import { setMockLocation } from "@/test-utils/mocks/reactRouterMocks";
import { clearReduxMocks, setAuthenticatedUser, setMockAuthState } from "@/test-utils/mocks/reactReduxMocks";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import { DashboardShell } from "../DashboardShell";

vi.mock("@/hooks/athlete/useIsLgViewport", () => ({
    useIsLgViewport: () => true,
}));

vi.mock("@/hooks/useDashboardScrollOnNavigation", () => ({
    useDashboardScrollOnNavigation: () => undefined,
}));

vi.mock("@/components/ui/layout/navbar/AppNavbar", () => ({
    AppNavbar: () => <div data-testid="app-navbar" />,
}));

vi.mock("@/components/organization/OrgPortalNavView", () => ({
    OrgPortalNavView: () => <div data-testid="org-portal-nav" />,
}));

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

const companyOrg = (id: number): OrganizationWithRoleOut => ({
    id,
    name: "QA Empresa",
    slug: "qa-empresa",
    description: null,
    logo_url: null,
    is_personal: false,
    subscription_tier: "free",
    subscription_expires_at: null,
    max_trainers: 10,
    max_clients: 100,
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
});

const personalOrg = (id: number): OrganizationWithRoleOut => ({
    ...companyOrg(id),
    name: "Mi espacio",
    slug: "personal",
    is_personal: true,
    org_role: "trainer",
    access_all_gyms: false,
});

function renderShell(path: string) {
    setMockLocation(path);
    return render(
        <Routes>
            <Route path="/dashboard" element={<DashboardShell />}>
                <Route path="org" element={<div data-testid="org-page" />} />
                <Route index element={<div data-testid="trainer-home" />} />
            </Route>
        </Routes>,
        { initialEntries: [path] },
    );
}

function setOwnerSession(activeOrgId: number) {
    setAuthenticatedUser({
        id: 1,
        nombre: "Nuria",
        apellidos: "Centro",
        email: "owner@test.com",
        role: USER_ROLES.TRAINER,
        is_active: true,
        is_verified: true,
        created_at: "2026-01-01T00:00:00Z",
    } as never);
    setMockAuthState({ activeOrgId, orgRole: "org_owner" });
}

describe("DashboardShell sidebarContext", () => {
    afterEach(() => {
        orgQuery.current = { data: undefined, isError: false, error: undefined, refetch: () => undefined };
        clearReduxMocks();
        setMockLocation("/");
    });

    it("marca org cuando la org activa es empresa", () => {
        orgQuery.current.data = [personalOrg(1), companyOrg(39)];
        setOwnerSession(39);
        renderShell("/dashboard/org");
        const aside = screen.getByTestId("dashboard-nav-sidebar");
        expect(aside).toHaveAttribute("data-sidebar-context", "org");
    });

    it("no marca org en Mi espacio (org personal)", () => {
        orgQuery.current.data = [personalOrg(1), companyOrg(39)];
        setOwnerSession(1);
        renderShell("/dashboard");
        const aside = screen.getByTestId("dashboard-nav-sidebar");
        expect(aside).not.toHaveAttribute("data-sidebar-context");
    });

    it("marca org en /dashboard/org mientras organizations/me sigue cargando", () => {
        orgQuery.current.data = undefined;
        setOwnerSession(39);
        renderShell("/dashboard/org");
        const aside = screen.getByTestId("dashboard-nav-sidebar");
        expect(aside).toHaveAttribute("data-sidebar-context", "org");
    });
});