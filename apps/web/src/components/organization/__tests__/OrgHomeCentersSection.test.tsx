/**
 * OrgHomeCentersSection — enlaces de cifras a Clientes (C8).
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { SupervisionCenterRow } from "@nexia/shared";
import { OrgHomeCentersSection } from "../OrgHomeCentersSection";

function centerRow(overrides: Partial<SupervisionCenterRow> = {}): SupervisionCenterRow {
    return {
        gym_id: 40,
        gym_name: "Norte QA",
        active_clients: 12,
        attention_count: 2,
        without_trainer_count: 0,
        inactive_14d_count: 1,
        managers: [],
        ...overrides,
    };
}

describe("OrgHomeCentersSection", () => {
    it("enlaza atención a clientes filtrados y el título al centro", () => {
        const { container } = render(
            <MemoryRouter>
                <OrgHomeCentersSection
                    rows={[centerRow()]}
                    trainers={[]}
                    status="ready"
                    error={null}
                    onRetry={() => {}}
                />
            </MemoryRouter>,
        );

        const attention = screen.getByRole("link", { name: "2" });
        expect(attention).toHaveAttribute(
            "href",
            "/dashboard/org/clients?vista=atencion&centro=40",
        );
        expect(screen.getByRole("link", { name: /Abrir centro: Norte QA/i })).toHaveAttribute(
            "href",
            "/dashboard/org/centros/40",
        );
        expect(container.querySelectorAll("a a").length).toBe(0);
    });

    it("sin atención no enlaza el cero", () => {
        render(
            <MemoryRouter>
                <OrgHomeCentersSection
                    rows={[centerRow({ attention_count: 0 })]}
                    trainers={[]}
                    status="ready"
                    error={null}
                    onRetry={() => {}}
                />
            </MemoryRouter>,
        );
        expect(screen.queryByRole("link", { name: "0" })).not.toBeInTheDocument();
    });
});