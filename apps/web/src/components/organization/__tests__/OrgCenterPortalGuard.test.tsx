/**
 * OrgCenterPortalGuard.test.tsx — Centro no visible redirige a Inicio empresa.
 */

import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OrgGymSummary } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { setMockLocation } from "@/test-utils/mocks/reactRouterMocks";
import { clearReduxMocks } from "@/test-utils/mocks/reactReduxMocks";
import { OrgCenterPortalGuard } from "../OrgCenterPortalGuard";

const gymsQuery = vi.hoisted(() => ({
    current: {
        data: undefined as OrgGymSummary[] | undefined,
        isLoading: false,
        isError: false,
        error: undefined as unknown,
        refetch: () => undefined,
    },
}));

vi.mock("@/hooks/organization/useOrgCompany", () => ({
    useOrgCompany: () => ({ gymsQuery: gymsQuery.current }),
}));

function gym(id: number, name: string): OrgGymSummary {
    return {
        id,
        name,
        address: null,
        client_count: 0,
        is_default: false,
    };
}

function renderGuard(path: string) {
    setMockLocation(path);
    return render(
        <Routes>
            <Route path="/dashboard">
                <Route path="org">
                    <Route path="centros/:gymId" element={<OrgCenterPortalGuard />}>
                        <Route index element={<p>Centro</p>} />
                    </Route>
                    <Route index element={<p>Inicio empresa</p>} />
                </Route>
            </Route>
        </Routes>,
        { initialEntries: [path] },
    );
}

describe("OrgCenterPortalGuard", () => {
    afterEach(() => {
        gymsQuery.current = {
            data: undefined,
            isLoading: false,
            isError: false,
            error: undefined,
            refetch: () => undefined,
        };
        clearReduxMocks();
        setMockLocation("/");
    });

    it("deja pasar un centro visible", () => {
        gymsQuery.current.data = [gym(2, "Norte"), gym(5, "Sur")];
        renderGuard("/dashboard/org/centros/2");
        expect(screen.getByText("Centro")).toBeInTheDocument();
    });

    it("redirige cuando el centro no está en la lista visible", () => {
        gymsQuery.current.data = [gym(2, "Norte")];
        renderGuard("/dashboard/org/centros/5");
        expect(screen.getByTestId("navigate")).toHaveAttribute("data-to", "/dashboard/org");
    });
});