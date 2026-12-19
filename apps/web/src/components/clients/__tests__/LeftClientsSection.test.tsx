/**
 * LeftClientsSection.test.tsx — Reactivar desde «De baja» sin sobre-mock.
 */

import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render } from "@/test-utils/render";
import { LeftClientsSection } from "../LeftClientsSection";

const unwrap = vi.fn(() => Promise.resolve({ event_id: 1, service_status: "active" }));
const reactivate = vi.fn(() => ({ unwrap }));

vi.mock("@nexia/shared", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@nexia/shared")>();
    return {
        ...actual,
        useReactivateClientMutation: () => [reactivate, { isLoading: false }],
        getMutationErrorMessage: () => "Error",
    };
});

describe("LeftClientsSection", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        unwrap.mockResolvedValue({ event_id: 1, service_status: "active" });
    });

    it("no muestra la sección si no hay bajas", () => {
        render(<LeftClientsSection orgId={1} people={[]} />);
        expect(screen.queryByText(/De baja/)).not.toBeInTheDocument();
    });

    it("muestra la sección y confirma reactivación", async () => {
        render(
            <LeftClientsSection
                orgId={42}
                people={[{ id: 7, nombre: "Ana", apellidos: "Costa" }]}
            />,
        );
        const summary = screen.getByText("De baja (1)");
        expect(summary).toBeInTheDocument();
        fireEvent.click(summary);
        const recordLink = await screen.findByRole("link", { name: "Ver ficha" });
        expect(recordLink).toHaveAttribute("href", "/dashboard/clients/7");
        const openButtons = screen.getAllByRole("button", { name: "Volver a dar de alta" });
        fireEvent.click(openButtons[0]);
        const confirmButtons = screen.getAllByRole("button", { name: "Volver a dar de alta" });
        fireEvent.click(confirmButtons[confirmButtons.length - 1]);
        expect(reactivate).toHaveBeenCalledWith(
            expect.objectContaining({ orgId: 42, clientId: 7, requestId: expect.any(String) }),
        );
    });
});