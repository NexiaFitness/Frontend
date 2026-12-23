/**
 * AppointmentForms.test.tsx — Nueva y Editar cita: horas que cuadran y un formulario que no se va.
 * Contexto: la regla de horas está en shared; aquí se comprueba que las dos pantallas la aplican.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { clients, createSession, updateSession, freeSlots, availability } = vi.hoisted(() => ({
    clients: vi.fn(),
    createSession: vi.fn(),
    updateSession: vi.fn(),
    freeSlots: vi.fn(),
    availability: vi.fn(),
}));

const APPOINTMENT = {
    id: 7,
    trainer_id: 34,
    client_id: 5,
    scheduled_date: "2026-12-28",
    start_time: "10:00:00",
    end_time: "11:00:00",
    duration_minutes: 60,
    session_type: "training",
    status: "scheduled",
    notes: null,
    location: null,
    meeting_link: null,
};

vi.mock("react-router-dom", async (original) => ({
    ...(await original<typeof import("react-router-dom")>()),
    useNavigate: () => vi.fn(),
    useParams: () => ({ id: "7" }),
}));
vi.mock("react-redux", () => ({ useSelector: () => ({ user: { role: "trainer" } }) }));
vi.mock("@/components/ui/feedback", async (original) => ({
    ...(await original<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: vi.fn(), showError: vi.fn() }),
}));
vi.mock("@nexia/shared/api/trainerApi", () => ({
    useGetCurrentTrainerProfileQuery: () => ({ data: { id: 34 }, isLoading: false }),
}));
vi.mock("@nexia/shared/api/clientsApi", () => ({
    useGetTrainerClientsQuery: clients,
    useGetClientQuery: () => ({ data: { nombre: "Lia", apellidos: "Costa" } }),
}));
vi.mock("@nexia/shared/api/schedulingApi", () => ({
    useGetScheduledSessionQuery: () => ({ data: APPOINTMENT, isLoading: false, isError: false }),
}));
vi.mock("@nexia/shared", async (original) => ({
    ...(await original<typeof import("@nexia/shared")>()),
    useScheduleSession: () => ({
        createSession,
        checkConflict: vi.fn(),
        getAvailableSlots: freeSlots,
        isLoading: false,
        isError: false,
        error: null,
    }),
    useUpdateScheduledSession: () => ({ updateSession, isUpdating: false, isError: false, error: null }),
    useTrainerFreeHours: availability,
}));

import { EditScheduledSessionPage } from "../EditScheduledSessionPage";
import { NewScheduledSessionPage } from "../NewScheduledSessionPage";

const LIA = { items: [{ id: 5, nombre: "Lia", apellidos: "Costa" }] };
const END_FIRST = "La hora de fin tiene que ser posterior a la de inicio.";

const openNew = () =>
    render(<NewScheduledSessionPage />, {
        wrapper: ({ children }) => (
            <MemoryRouter initialEntries={["/dashboard/scheduling/new?date=2026-12-28&clientId=5"]}>{children}</MemoryRouter>
        ),
    });

function pickTime(label: string, clock: string) {
    fireEvent.click(screen.getByRole("button", { name: label }));
    fireEvent.click(screen.getByRole("option", { name: clock }));
}

beforeEach(() => {
    // jsdom no lo tiene y la lista de horas lo usa al abrirse.
    Element.prototype.scrollIntoView = vi.fn();
    clients.mockReset().mockReturnValue({ data: LIA, isLoading: false, isFetching: false, isError: false });
    createSession.mockReset().mockResolvedValue({});
    updateSession.mockReset().mockResolvedValue({});
    freeSlots.mockReset().mockResolvedValue({ available_slots: [] });
    availability.mockReset().mockReturnValue({ slots: [], notice: "Aún no has indicado a qué horas trabajas.", isLoading: false });
});

describe("Nueva cita", () => {
    it("no guarda una cita que acaba antes de empezar", async () => {
        openNew();
        pickTime("Hora de fin", "08:00");
        fireEvent.click(screen.getByRole("button", { name: "Crear cita" }));
        expect(await screen.findByText(END_FIRST)).toBeInTheDocument();
        expect(createSession).not.toHaveBeenCalled();
    });

    it("la duración mueve el fin, y cambiar el inicio respeta la duración", async () => {
        openNew();
        fireEvent.change(screen.getByLabelText("Duración (min)"), { target: { value: "90" } });
        pickTime("Hora de inicio", "11:00");
        fireEvent.click(screen.getByRole("button", { name: "Crear cita" }));
        await waitFor(() => expect(createSession).toHaveBeenCalled());
        expect(createSession.mock.calls[0][0]).toMatchObject({
            startTime: "11:00",
            endTime: "12:30",
            durationMinutes: 90,
        });
    });

    it("las horas libres se piden para la duración puesta", () => {
        openNew();
        expect(availability).toHaveBeenLastCalledWith(34, "2026-12-28", 60);
        fireEvent.change(screen.getByLabelText("Duración (min)"), { target: { value: "90" } });
        expect(availability).toHaveBeenLastCalledWith(34, "2026-12-28", 90);
    });

    it("buscar sin resultados no quita el formulario ni lo escrito", () => {
        const { rerender } = openNew();
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
        clients.mockReturnValue({ data: { items: [] }, isLoading: false, isFetching: true, isError: false });
        rerender(<NewScheduledSessionPage />);
        expect(screen.getByLabelText("Buscar cliente")).toBeInTheDocument();
        expect(screen.getByLabelText("Notas")).toHaveValue("Rodilla");
    });

    it("si falla la búsqueda lo dice sin quitar el formulario", () => {
        clients.mockReturnValue({ data: LIA, isLoading: false, isFetching: false, isError: true, error: { status: 500 } });
        openNew();
        expect(screen.getByLabelText("Buscar cliente")).toBeInTheDocument();
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("la lupa queda por encima del campo", () => {
        const { container } = openNew();
        const icon = container.querySelector("svg.lucide-search");
        expect(icon).toHaveClass("z-10");
    });

    it("sin horario puesto no dice que no queden horas", () => {
        openNew();
        expect(screen.getByText(/Aún no has indicado a qué horas trabajas/)).toBeInTheDocument();
        expect(screen.queryByText(/No hay horas libres/)).not.toBeInTheDocument();
    });
});

describe("Editar cita", () => {
    it("no guarda una cita que acaba antes de empezar", async () => {
        render(<EditScheduledSessionPage />);
        pickTime("Hora de fin", "09:00");
        fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
        expect(await screen.findByText(END_FIRST)).toBeInTheDocument();
        expect(updateSession).not.toHaveBeenCalled();
    });

    it("la duración mueve el fin", async () => {
        render(<EditScheduledSessionPage />);
        fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "45" } });
        fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
        await waitFor(() => expect(updateSession).toHaveBeenCalled());
        expect(updateSession.mock.calls[0][1]).toMatchObject({ end_time: "10:45", duration_minutes: 45 });
    });
});
