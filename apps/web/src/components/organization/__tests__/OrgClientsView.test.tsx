/**
 * OrgClientsView.test.tsx — U2. Una sede no pinta columna ni filtro de sede.
 * Contexto: F1-P5b. La vista recibe el roster de supervisión. Con dos centros,
 * la columna Centro y el selector Sede sí están. Reasignar está en la ficha.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { act, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SupervisionRosterRow } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { RESUME_CONFIRM_BODY } from "@/components/clients/clientLeavePresentation";
import { OrgClientsView, type OrgClientsViewProps } from "../OrgClientsView";
import { filterRoster, readClientView } from "../orgSupervisionList";

const ana: SupervisionRosterRow = {
    client_id: 1,
    nombre: "Ana",
    apellidos: "García",
    is_active: true,
    trainer_id: 9,
    trainer_nombre: "Luis",
    trainer_apellidos: "Pérez",
    home_gym_id: 2,
    home_gym_name: null,
    last_completed_on: null,
    next_session_on: null,
    adherence_status: "insufficient",
    adherence_ratio: null,
    adherence_completed: 0,
    adherence_due: 0,
    satisfaction_rating: null,
    satisfaction_on: null,
};

const onlyGym = { id: 2, name: "Sala única" };
const secondGym = { id: 3, name: "Sala norte" };

function props(overrides: Partial<OrgClientsViewProps> = {}): OrgClientsViewProps {
    return {
        clients: [ana],
        totalClients: 1,
        filteredCount: 1,
        attention: new Map(),
        gyms: [onlyGym],
        trainers: [{ value: "9", label: "Luis Pérez" }],
        showSite: false,
        query: "",
        trainerId: "",
        centerId: "",
        view: "todos",
        sort: null,
        page: 1,
        totalPages: 1,
        openClient: null,
        openMissing: false,
        openReason: null,
        status: "ready",
        error: undefined,
        onQueryChange: vi.fn(),
        onTrainerChange: vi.fn(),
        onCenterChange: vi.fn(),
        onViewChange: vi.fn(),
        onSortChange: vi.fn(),
        onPageChange: vi.fn(),
        onClear: vi.fn(),
        onCloseClient: vi.fn(),
        onAssignResponsible: vi.fn(),
        onRetry: vi.fn(),
        onInvite: vi.fn(),
        clientHref: (clientId) => `/dashboard/org/clients?cliente=${clientId}`,
        today: new Date(2026, 11, 3),
        ...overrides,
    };
}

describe("OrgClientsView", () => {
    it("con una sede no muestra la columna ni el filtro de sede", () => {
        render(<OrgClientsView {...props()} />);
        expect(screen.getAllByText("Ana").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Luis Pérez").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Al día").length).toBeGreaterThan(0);
        expect(screen.queryByRole("columnheader", { name: "Centro" })).not.toBeInTheDocument();
        expect(screen.queryByLabelText("Centro")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Invitar atleta" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Reasignar" })).not.toBeInTheDocument();
        for (const link of screen.getAllByRole("link", { name: "Ana García" })) {
            expect(link).toHaveAttribute("href", "/dashboard/org/clients?cliente=1");
        }
    });

    it("la ficha de quien ya tiene responsable ofrece Reasignar", () => {
        render(<OrgClientsView {...props({ openClient: ana })} />);
        expect(screen.getByRole("button", { name: "Reasignar" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Asignar" })).not.toBeInTheDocument();
    });

    it("la ficha de quien no tiene responsable ofrece Asignar", () => {
        render(<OrgClientsView {...props({ openClient: { ...ana, trainer_id: null } })} />);
        expect(screen.getByRole("button", { name: "Asignar" })).toBeInTheDocument();
    });

    it("con dos centros muestra la columna Centro y el filtro en la barra", () => {
        render(
            <OrgClientsView
                {...props({
                    clients: [{ ...ana, home_gym_name: "Sala única" }],
                    gyms: [onlyGym, secondGym],
                    showSite: true,
                })}
            />,
        );
        expect(screen.getByRole("columnheader", { name: "Centro" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Centro" })).toBeInTheDocument();
        expect(screen.getAllByText("Sala única").length).toBeGreaterThan(0);
    });

    it("dice cuántos clientes no se pudieron leer y sigue pintando el resto", () => {
        render(<OrgClientsView {...props({ unreadableClients: 2 })} />);
        expect(
            screen.getByText("2 clientes no se pudieron leer y no aparecen en la lista. El resto es correcto."),
        ).toBeInTheDocument();
        expect(screen.getAllByText("Ana").length).toBeGreaterThan(0);
    });

    it("sin filas apartadas no hay aviso", () => {
        render(<OrgClientsView {...props()} />);
        expect(screen.queryByText(/no se pudo leer|no se pudieron leer/)).not.toBeInTheDocument();
    });

    it("quien está en pausa lo dice en Estado y su ficha ofrece Reanudar", async () => {
        const paused = { ...ana, service_status: "paused" as const };
        const onResume = vi.fn();
        render(
            <OrgClientsView
                {...props({ clients: [paused], openClient: paused, onPause: vi.fn(), onResume })}
            />,
        );
        expect(screen.getAllByText("En pausa").length).toBeGreaterThan(1);
        expect(screen.queryByRole("button", { name: "Pausar" })).not.toBeInTheDocument();
        act(() => {
            screen.getByRole("button", { name: "Reanudar" }).click();
        });
        expect(onResume).not.toHaveBeenCalled();
        expect(await screen.findByText(RESUME_CONFIRM_BODY)).toBeInTheDocument();
        const confirmButtons = screen.getAllByRole("button", { name: "Reanudar" });
        act(() => {
            confirmButtons[confirmButtons.length - 1]?.click();
        });
        expect(onResume).toHaveBeenCalledOnce();
    });

    it("pinta el error de servicio en la ficha", () => {
        render(
            <OrgClientsView
                {...props({ openClient: ana, onPause: vi.fn(), serviceError: "Este cliente no está en pausa." })}
            />,
        );
        expect(screen.getByRole("alert")).toHaveTextContent("Este cliente no está en pausa.");
        expect(screen.getByRole("button", { name: "Pausar" })).toBeInTheDocument();
    });
});

describe("filterRoster", () => {
    it("la vista En pausa deja solo a quien está en pausa", () => {
        const rows = [ana, { ...ana, client_id: 2, service_status: "paused" as const }];
        expect(filterRoster(rows, new Map(), "", "en-pausa", "").map((row) => row.client_id)).toEqual([2]);
        expect(readClientView("en-pausa")).toBe("en-pausa");
        expect(readClientView("pausa")).toBe("todos");
    });
});
