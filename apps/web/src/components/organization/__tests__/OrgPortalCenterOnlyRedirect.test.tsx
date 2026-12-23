/**
 * OrgPortalCenterOnlyRedirect.test.tsx — Un enlace de la empresa abre lo mismo en el único centro.
 * Contexto: el dueño comparte la ficha o el panel de un cliente con el encargado de un centro.
 * @author Frontend Team
 * @since 9.2.0
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { OrgPortalCenterOnlyRedirect } from "../OrgPortalCenterOnlyRedirect";

vi.unmock("react-router-dom");
vi.mock("react-redux", async (importOriginal) => ({
    ...(await importOriginal<typeof import("react-redux")>()),
    useSelector: () => "org_manager",
}));
vi.mock("@/hooks/organization/useOrgCompany", () => ({
    useOrgCompany: () => ({
        org: { access_all_gyms: false },
        gymsQuery: { isLoading: false, data: [{ id: 83, name: "Norte" }] },
    }),
}));

function Here() {
    const { pathname, search } = useLocation();
    return <p>{pathname + search}</p>;
}

describe("OrgPortalCenterOnlyRedirect", () => {
    it.each([
        ["/dashboard/org/clients?cliente=587&vista=en-pausa", "/dashboard/org/centros/83/clients?cliente=587&vista=en-pausa"],
        ["/dashboard/org/clients/587", "/dashboard/org/centros/83/clients/587"],
        ["/dashboard/org/team", "/dashboard/org/centros/83/team"],
    ])("%s", (from, to) => {
        render(
            <MemoryRouter initialEntries={[from]}>
                <OrgPortalCenterOnlyRedirect>
                    <Here />
                </OrgPortalCenterOnlyRedirect>
            </MemoryRouter>,
        );
        expect(screen.getByText(to)).toBeInTheDocument();
    });
});
