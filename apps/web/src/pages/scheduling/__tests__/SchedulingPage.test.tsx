/**
 * SchedulingPage.test.tsx — El día que se pulsa es el día de la cita, y el mes se pide entero.
 * Contexto: las fechas del calendario son locales. Corre en Europe/Madrid (vitest.config.ts).
 * @author Frontend Team
 * @since 9.2.0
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
}));

import { SchedulingPage } from "../SchedulingPage";

describe("SchedulingPage", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 23, 12));
        navigate.mockReset();
        profile.mockReset().mockReturnValue({ data: { id: 34 }, isLoading: false });
        list.mockReset().mockReturnValue({ sessions: [], isLoading: false, isError: false });
        upcoming.mockReset().mockReturnValue({ upcomingSession: null, isLoading: false });
    });
    afterEach(() => vi.useRealTimers());

    it("pulsar el 28 abre una cita para el 28", () => {
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Nueva cita el 28 de diciembre" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/new?date=2026-12-28");
    });

    it("no dice que no haya citas mientras carga ni si no se han podido leer", () => {
        profile.mockReturnValue({ data: undefined, isLoading: true });
        const view = render(<SchedulingPage />);
        expect(screen.queryByText("No tienes citas próximas")).not.toBeInTheDocument();
        profile.mockReturnValue({ data: { id: 34 }, isLoading: false });
        upcoming.mockReturnValue({ upcomingSession: null, isLoading: false, isError: true });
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
        const session = {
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
        upcoming.mockReturnValue({ upcomingSession: session, isLoading: false });
        render(<SchedulingPage />);
        fireEvent.click(screen.getByText("Ana García"));
        const sheet = screen.getByRole("dialog", { name: "Ana García" });
        expect(sheet).toHaveTextContent("Traer gomas");
        expect(sheet).toHaveTextContent("Gimnasio");
        expect(navigate).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Editar" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/9/edit");
    });
});
