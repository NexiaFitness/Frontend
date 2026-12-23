/**
 * LeftClientsSection.test.tsx — Reactivar desde «De baja» con el flujo real.
 * Contexto: un clic si todo sigue valiendo; si no, se elige; quien no puede elegir lo pide.
 * Desde 9.2.0 antes se leen sus citas, y lo decidido sobre ellas viaja en el mismo envío.
 */

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { ClientPlacement } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { LeftClientsSection } from "../LeftClientsSection";

const net = vi.hoisted(() => ({ placement: "none" as string, reactivate: vi.fn() }));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useReactivateClientMutation: () => [net.reactivate, { isLoading: false }],
    getMutationErrorMessage: () => "Error",
    useGetFutureAppointmentsQuery: () => ({
        currentData: [],
        isError: false,
        isFetching: false,
        refetch: vi.fn(),
    }),
}));

vi.mock("@nexia/shared/api/relationshipApi", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared/api/relationshipApi")>()),
    useGetClientServiceQuery: () => ({
        data: { placement: net.placement, home_gym_id: 59, previous_trainer_id: 58 },
        isFetching: false,
        isError: false,
    }),
}));

vi.mock("@/components/organization/OrgClientTransferModal", () => ({
    OrgClientTransferModal: ({ kind, people }: { kind: string; people: { gymId: number; trainerId: number }[] }) => (
        <p>{`${kind} ${people[0].gymId} ${people[0].trainerId}`}</p>
    ),
}));

function openFor(placement: ClientPlacement) {
    net.placement = placement;
    render(<LeftClientsSection orgId={42} people={[{ id: 7, nombre: "Ana", apellidos: "Costa" }]} />);
    fireEvent.click(screen.getByText("De baja (1)"));
    fireEvent.click(screen.getAllByRole("button", { name: "Volver a dar de alta" })[0]);
}

describe("LeftClientsSection", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.reactivate.mockReturnValue({ unwrap: () => Promise.resolve({ event_id: 1, service_status: "active" }) });
    });

    it("no muestra la sección si no hay bajas", () => {
        render(<LeftClientsSection orgId={1} people={[]} />);
        expect(screen.queryByText(/De baja/)).not.toBeInTheDocument();
    });

    it("con su centro y su entrenador disponibles es un clic", async () => {
        openFor("none");
        expect(screen.getByRole("link", { name: "Ver ficha" })).toHaveAttribute("href", "/dashboard/clients/7");
        const buttons = screen.getAllByRole("button", { name: "Volver a dar de alta" });
        fireEvent.click(buttons[buttons.length - 1]);
        await waitFor(() =>
            expect(net.reactivate).toHaveBeenCalledWith({
                orgId: 42,
                clientId: 7,
                requestId: expect.any(String),
                appointments: [],
            }),
        );
    });

    it("si no siguen valiendo se eligen y nada se envía antes", () => {
        openFor("choose");
        expect(screen.getByText("reactivate 59 58")).toBeInTheDocument();
        expect(net.reactivate).not.toHaveBeenCalled();
    });

    it("quien no puede elegir centro lo pide a un encargado", () => {
        openFor("ask_manager");
        expect(screen.getByText(/Pide a un encargado/)).toBeInTheDocument();
        expect(screen.getAllByRole("button", { name: "Volver a dar de alta" })).toHaveLength(1);
        expect(net.reactivate).not.toHaveBeenCalled();
    });
});
