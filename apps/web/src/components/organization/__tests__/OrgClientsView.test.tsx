/**
 * OrgClientsView.test.tsx — U2. Una sede no pinta columna ni filtro de sede.
 * Contexto: F1-P5b. La vista recibe los centros ya leídos. Con dos centros,
 * la columna Centro y el selector Sede sí están.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { OrgClientOut, OrgGymSummary } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { OrgClientsView, type OrgClientsViewProps } from "../OrgClientsView";

const ana: OrgClientOut = {
    id: 1,
    nombre: "Ana",
    apellidos: "García",
    mail: "ana@nexia.test",
    home_gym_id: 2,
};

const onlyGym: OrgGymSummary = { id: 2, name: "Sala única", address: null };
const secondGym: OrgGymSummary = { id: 3, name: "Sala norte", address: "Norte 1" };

function props(overrides: Partial<OrgClientsViewProps> = {}): OrgClientsViewProps {
    return {
        clients: [ana],
        totalClients: 1,
        filteredCount: 1,
        gyms: [onlyGym],
        showSite: false,
        query: "",
        siteId: "",
        sort: null,
        page: 1,
        totalPages: 1,
        status: "ready",
        error: undefined,
        onQueryChange: vi.fn(),
        onSiteChange: vi.fn(),
        onSortChange: vi.fn(),
        onPageChange: vi.fn(),
        onClear: vi.fn(),
        onRetry: vi.fn(),
        ...overrides,
    };
}

describe("OrgClientsView", () => {
    it("con una sede no muestra la columna ni el filtro de sede", () => {
        render(<OrgClientsView {...props()} />);
        expect(screen.getAllByText("Ana").length).toBeGreaterThan(0);
        expect(screen.getAllByText("ana@nexia.test").length).toBeGreaterThan(0);
        expect(screen.queryByRole("columnheader", { name: "Centro" })).not.toBeInTheDocument();
        expect(screen.queryByLabelText("Sede")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /reasignar/i })).not.toBeInTheDocument();
    });

    it("con dos sedes muestra la columna Centro y el filtro Sede", () => {
        render(
            <OrgClientsView
                {...props({
                    gyms: [onlyGym, secondGym],
                    showSite: true,
                })}
            />,
        );
        expect(screen.getByRole("columnheader", { name: "Centro" })).toBeInTheDocument();
        expect(screen.getByLabelText("Sede")).toBeInTheDocument();
        expect(screen.getAllByText("Sala única").length).toBeGreaterThan(0);
    });
});
