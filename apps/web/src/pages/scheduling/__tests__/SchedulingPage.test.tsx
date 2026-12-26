/**
 * SchedulingPage.test.tsx — El día se elige, y Nueva cita usa ese día.
 * Contexto: las fechas del calendario son locales. Corre en Europe/Madrid (vitest.config.ts).
 * En jsdom el viewport es móvil: el mes compacto elige el día y el toque abre el resumen.
 * @author Frontend Team
 * @since 9.3.0
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { navigate, list, upcoming, profile } = vi.hoisted(() => ({
    profile: vi.fn(),
    navigate: vi.fn(),
    list: vi.fn(),
    upcoming: vi.fn(),
}));

vi.mock("react-router-dom", async (original) => ({
    ...(await original<typeof import("react-router-dom")>()),
    useNavigate: () => navigate,
}));
vi.mock("react-redux", () => ({ useSelector: () => ({ user: { role: "trainer" } }) }));
vi.mock("@nexia/shared/api/trainerApi", () => ({
    useGetCurrentTrainerProfileQuery: profile,
}));
vi.mock("@nexia/shared", async (original) => ({
    ...(await original<typeof import("@nexia/shared")>()),
    useGetScheduledSessions: list,
    useUpcomingScheduledSession: upcoming,
}));
vi.mock("@/components/scheduling", async () => ({
    ScheduledSessionCalendar: (await import("@/components/scheduling/ScheduledSessionCalendar"))
        .ScheduledSessionCalendar,
    UpcomingScheduledSessionCard: (await import("@/components/scheduling/UpcomingScheduledSessionCard"))
        .UpcomingScheduledSessionCard,
    TrainerAvailabilitySection: () => null,
    TrainerAgendaMonthPicker: (await import("@/components/scheduling/TrainerAgendaMonthPicker"))
        .TrainerAgendaMonthPicker,
    TrainerAgendaDayPanel: (await import("@/components/scheduling/TrainerAgendaDayPanel")).TrainerAgendaDayPanel,
    TrainerAgendaSkeleton: (await import("@/components/scheduling/TrainerAgendaSkeleton")).TrainerAgendaSkeleton,
}));

import { SchedulingPage } from "../SchedulingPage";

const appointment = {
    id: 9,
    trainer_id: 34,
    client_id: 2,
    client_name: "Ana García",
    scheduled_date: "2026-12-23",
    start_time: "10:00",
    end_time: "11:00",
    duration_minutes: 60,
    session_type: "training",
    status: "scheduled",
    notes: "Traer gomas",
    location: "gym",
    meeting_link: null,
    reminder_sent: false,
    created_at: "2026-12-01T10:00:00",
    updated_at: "2026-12-01T10:00:00",
    is_active: true,
};

describe("SchedulingPage", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 23, 12));
        navigate.mockReset();
        profile.mockReset().mockReturnValue({ data: { id: 34 }, isLoading: false, isError: false, refetch: vi.fn() });
        list.mockReset().mockReturnValue({ sessions: [], isLoading: false, isError: false, refetch: vi.fn() });
        upcoming.mockReset().mockReturnValue({
            upcomingSession: null,
            isLoading: false,
            isError: false,
            refetch: vi.fn(),
        });
    });
    afterEach(() => vi.useRealTimers());

    it("elegir el 28 y agendar ese día abre una cita para el 28", () => {
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Ver el 28 de diciembre" }));
        fireEvent.click(screen.getByRole("button", { name: "Agendar este día" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/new?date=2026-12-28");
    });

    it("Nueva cita usa el día elegido", () => {
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Ver el 28 de diciembre" }));
        fireEvent.click(screen.getByRole("button", { name: "Nueva cita" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/new?date=2026-12-28");
    });

    it("no dice que no haya citas mientras carga ni si no se han podido leer", () => {
        profile.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch: vi.fn() });
        const view = render(<SchedulingPage />);
        expect(screen.queryByText("No tienes citas próximas")).not.toBeInTheDocument();
        expect(screen.getByRole("status", { name: "Cargando agenda" })).toBeInTheDocument();
        profile.mockReturnValue({ data: { id: 34 }, isLoading: false, isError: false, refetch: vi.fn() });
        upcoming.mockReturnValue({ upcomingSession: null, isLoading: false, isError: true, refetch: vi.fn() });
        view.rerender(<SchedulingPage />);
        expect(screen.queryByText("No tienes citas próximas")).not.toBeInTheDocument();
        expect(screen.getByText("No se ha podido leer tu próxima cita.")).toBeInTheDocument();
    });

    it("pide el mes del 1 al 31", () => {
        render(<SchedulingPage />);
        expect(list).toHaveBeenCalledWith({
            trainer_id: 34,
            start_date: "2026-12-01",
            end_date: "2026-12-31",
        });
    });

    it("en móvil el toque abre el resumen y Editar lleva a la página", () => {
        upcoming.mockReturnValue({ upcomingSession: appointment, isLoading: false, isError: false, refetch: vi.fn() });
        list.mockReturnValue({ sessions: [appointment], isLoading: false, isError: false, refetch: vi.fn() });
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Abrir cita: 10:00, Ana García, Entrenamiento, Agendada" }));
        const sheet = screen.getByRole("dialog", { name: "Ana García" });
        expect(sheet).toHaveTextContent("Traer gomas");
        expect(sheet).toHaveTextContent("Gimnasio");
        expect(navigate).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/9/edit");
    });

    it("la próxima cita no se repite cuando ya es la del día elegido", () => {
        upcoming.mockReturnValue({ upcomingSession: appointment, isLoading: false, isError: false, refetch: vi.fn() });
        list.mockReturnValue({ sessions: [appointment], isLoading: false, isError: false, refetch: vi.fn() });
        render(<SchedulingPage />);
        expect(screen.queryByRole("button", { name: /Próxima cita:/ })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Ver el 28 de diciembre" }));
        expect(screen.getByRole("button", { name: /Próxima cita:/ })).toBeInTheDocument();
    });

    it("si el mes no se puede leer, se puede reintentar", () => {
        const refetch = vi.fn();
        list.mockReturnValue({
            sessions: [],
            isLoading: false,
            isError: true,
            error: { status: 500 },
            refetch,
        });
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(refetch).toHaveBeenCalled();
    });
});
