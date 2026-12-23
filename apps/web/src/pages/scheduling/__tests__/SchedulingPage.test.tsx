/**
 * SchedulingPage.test.tsx — El día que se pulsa es el día de la cita, y el mes se pide entero.
 * Contexto: las fechas del calendario son locales. Corre en Europe/Madrid (vitest.config.ts).
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { navigate, list, upcoming } = vi.hoisted(() => ({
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
    useGetCurrentTrainerProfileQuery: () => ({ data: { id: 34 } }),
}));
vi.mock("@nexia/shared", async (original) => ({
    ...(await original<typeof import("@nexia/shared")>()),
    useGetScheduledSessions: list,
    useUpcomingScheduledSession: upcoming,
}));
vi.mock("@/components/scheduling", async () => ({
    ScheduledSessionCalendar: (await import("@/components/scheduling/ScheduledSessionCalendar"))
        .ScheduledSessionCalendar,
    UpcomingScheduledSessionCard: () => null,
    TrainerAvailabilitySection: () => null,
}));

import { SchedulingPage } from "../SchedulingPage";

describe("SchedulingPage", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 23, 12));
        navigate.mockReset();
        list.mockReset().mockReturnValue({ sessions: [], isLoading: false, isError: false });
        upcoming.mockReset().mockReturnValue({ upcomingSession: null, isLoading: false });
    });
    afterEach(() => vi.useRealTimers());

    it("pulsar el 28 abre una cita para el 28", () => {
        render(<SchedulingPage />);
        fireEvent.click(screen.getByRole("button", { name: "Nueva cita el 28 de diciembre" }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/scheduling/new?date=2026-12-28");
    });

    it("pide el mes del 1 al 31", () => {
        render(<SchedulingPage />);
        expect(list).toHaveBeenCalledWith({
            trainer_id: 34,
            start_date: "2026-12-01",
            end_date: "2026-12-31",
        });
    });
});
