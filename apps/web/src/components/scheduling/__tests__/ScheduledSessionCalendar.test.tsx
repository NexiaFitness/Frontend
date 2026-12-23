/**
 * ScheduledSessionCalendar.test.tsx — Cada cita dice con quién es, también en móvil.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import { ScheduledSessionCalendar } from "../ScheduledSessionCalendar";
import { UpcomingScheduledSessionCard } from "../UpcomingScheduledSessionCard";

function appointment(partial: Partial<ScheduledSession>): ScheduledSession {
    return {
        id: 1,
        trainer_id: 34,
        client_id: 395,
        client_name: "Lia Costa",
        scheduled_date: "2026-12-28",
        start_time: "10:00:00",
        end_time: "11:00:00",
        duration_minutes: 60,
        session_type: "training",
        status: "scheduled",
        notes: null,
        location: null,
        meeting_link: null,
        reminder_sent: false,
        created_at: "",
        updated_at: "",
        is_active: true,
        ...partial,
    };
}

function calendar(sessions: ScheduledSession[], onSessionClick = vi.fn()) {
    render(
        <ScheduledSessionCalendar
            sessions={sessions}
            currentMonth={new Date(2026, 11, 1)}
            onMonthChange={vi.fn()}
            onSessionClick={onSessionClick}
        />,
    );
    return onSessionClick;
}

describe("ScheduledSessionCalendar", () => {
    it("la celda dice la hora y el cliente", () => {
        calendar([appointment({})]);
        const cell = screen.getByRole("button", {
            name: "Editar cita: 10:00, Lia Costa, Entrenamiento, Agendada",
        });
        expect(within(cell).getByText("Lia Costa")).toBeInTheDocument();
    });

    it("la lista del mes va por día y hora, y abre la cita", () => {
        const late = appointment({ id: 2, client_name: "Ana Ruiz", start_time: "18:00:00" });
        const last = appointment({ id: 3, client_name: "Noa Gil", scheduled_date: "2026-12-31" });
        const open = calendar([last, late, appointment({})]);

        const rows = within(screen.getByRole("list", { name: "Citas del mes" })).getAllByRole("button");
        expect(rows.map((row) => row.textContent)).toEqual([
            expect.stringContaining("Lia Costa"),
            expect.stringContaining("Ana Ruiz"),
            expect.stringContaining("Noa Gil"),
        ]);
        fireEvent.click(rows[2]);
        expect(open).toHaveBeenCalledWith(last);
    });

    it("sin permiso para ver al cliente no se inventa un nombre", () => {
        calendar([appointment({ client_name: null, scheduled_date: "2026-12-01" })]);
        expect(screen.getAllByText("Cliente anterior").length).toBeGreaterThan(0);
    });
});

it("la próxima cita dice con quién es", () => {
    render(<UpcomingScheduledSessionCard session={appointment({})} />);
    expect(screen.getByText("Lia Costa")).toBeInTheDocument();
});
