/**
 * DashboardShell.viewportChange.test.tsx — La página no se desmonta al cruzar lg.
 *
 * Contexto: con un layout por tamaño, girar una tablet vaciaba cualquier formulario a medias.
 * Aquí se comprueba para los tres roles, en los dos sentidos.
 */

import React, { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { act, fireEvent } from "@testing-library/react";
import { render, screen } from "@/test-utils/render";
import { setMockLocation } from "@/test-utils/mocks/reactRouterMocks";
import { clearReduxMocks, setAuthenticatedUser } from "@/test-utils/mocks/reactReduxMocks";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import { DashboardShell } from "../DashboardShell";

const viewport = vi.hoisted(() => ({
    isLg: true,
    notify: undefined as ((value: boolean) => void) | undefined,
}));

vi.mock("@/hooks/athlete/useIsLgViewport", async () => {
    const react = await vi.importActual<typeof import("react")>("react");
    return {
        useIsLgViewport: () => {
            const [isLg, setIsLg] = react.useState(viewport.isLg);
            viewport.notify = setIsLg;
            return isLg;
        },
    };
});

vi.mock("@/hooks/useDashboardScrollOnNavigation", () => ({
    useDashboardScrollOnNavigation: () => undefined,
}));

vi.mock("@/components/ui/layout/navbar/AppNavbar", () => ({
    AppNavbar: () => <div data-testid="desktop-menu" />,
}));

vi.mock("../DashboardSidebar", () => ({
    DashboardSidebar: () => null,
}));

vi.mock("@/components/dashboard/PlatformMobileChrome", () => ({
    PlatformMobileHeader: () => null,
    PlatformMobileBottomNav: () => <div data-testid="mobile-menu" />,
}));

vi.mock("@/components/athlete/AthleteBottomNav", () => ({
    AthleteBottomNav: () => <div data-testid="mobile-menu" />,
}));

const DraftPage: React.FC = () => {
    const [draft, setDraft] = useState("");
    return <input aria-label="Borrador" value={draft} onChange={(e) => setDraft(e.target.value)} />;
};

function renderShell(role: string) {
    viewport.isLg = true;
    setMockLocation("/dashboard");
    setAuthenticatedUser({
        id: 1,
        nombre: "Nuria",
        apellidos: "Prueba",
        email: "nuria@test.com",
        role,
        is_active: true,
        is_verified: true,
        created_at: "2026-01-01T00:00:00Z",
    } as never);
    render(
        <Routes>
            <Route path="/dashboard" element={<DashboardShell />}>
                <Route index element={<DraftPage />} />
            </Route>
        </Routes>,
        { initialEntries: ["/dashboard"] },
    );
}

describe("DashboardShell al cruzar lg", () => {
    afterEach(() => {
        clearReduxMocks();
        setMockLocation("/");
    });

    it.each([USER_ROLES.TRAINER, USER_ROLES.ATHLETE, USER_ROLES.ADMIN])(
        "conserva lo escrito al girar la tablet (%s)",
        (role) => {
            renderShell(role);
            const field = screen.getByLabelText("Borrador");
            fireEvent.change(field, { target: { value: "sentadilla" } });

            act(() => viewport.notify?.(false));
            expect(screen.getByLabelText("Borrador")).toBe(field);

            act(() => viewport.notify?.(true));
            expect(screen.getByLabelText("Borrador")).toBe(field);
            expect(field).toHaveValue("sentadilla");
        },
    );

    it("cambia el menú con el tamaño", () => {
        renderShell(USER_ROLES.TRAINER);
        expect(screen.getByTestId("desktop-menu")).toBeInTheDocument();

        act(() => viewport.notify?.(false));
        expect(screen.queryByTestId("desktop-menu")).not.toBeInTheDocument();
        expect(screen.getByTestId("mobile-menu")).toBeInTheDocument();
    });
});
