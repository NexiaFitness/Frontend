/**
 * ScheduledSessionCalendar.test.tsx — El mes de escritorio elige el día y abre la cita.
 * @author Frontend Team
 * @since 9.3.0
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

function calendar(
    sessions: ScheduledSession[],
    onSessionClick = vi.fn(),
    onSelectDay = vi.fn(),
) {
    render(
        <ScheduledSessionCalendar
            sessions={sessions}
            currentMonth={new Date(2026, 11, 1)}
            selectedDay="2026-12-23"
            onMonthChange={vi.fn()}
            onSelectDay={onSelectDay}
            onSessionClick={onSessionClick}
        />,
    );
    return { onSessionClick, onSelectDay };
}

describe("ScheduledSessionCalendar", () => {
    it("la celda dice la hora y el cliente", () => {
        calendar([appointment({})]);
        const cell = screen.getByRole("button", {
            name: "Abrir cita: 10:00, Lia Costa, Entrenamiento, Agendada",
        });
        expect(within(cell).getByText("Lia Costa")).toBeInTheDocument();
    });

    it("pulsar el día lo elige, y no crea una cita", () => {
        const { onSelectDay } = calendar([]);
        fireEvent.click(screen.getByRole("button", { name: "Ver el 28 de diciembre" }));
        expect(onSelectDay).toHaveBeenCalledWith("2026-12-28");
    });

    it("la cita de la celda se abre", () => {
        const session = appointment({});
        const { onSessionClick } = calendar([session]);
        fireEvent.click(
            screen.getByRole("button", { name: "Abrir cita: 10:00, Lia Costa, Entrenamiento, Agendada" }),
        );
        expect(onSessionClick).toHaveBeenCalledWith(session);
    });

    it("la cancelada se ve y no cuenta como cita del mes", () => {
        calendar([
            appointment({}),
            appointment({ id: 2, status: "cancelled", start_time: "18:00:00", client_name: "Ana Ruiz" }),
        ]);
        expect(screen.getByText("1 cita este mes · 1 cancelada")).toBeInTheDocument();
        expect(screen.getByText("Cancelada")).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Abrir cita: 18:00, Ana Ruiz, Entrenamiento, Cancelada" }).className,
        ).not.toMatch(/line-through/);
    });

    it("si el día no cabe, el resto se abre eligiendo el día", () => {
        const { onSelectDay } = calendar([
            appointment({ id: 1, start_time: "09:00:00" }),
            appointment({ id: 2, start_time: "11:00:00", client_name: "Ana Ruiz" }),
            appointment({ id: 3, start_time: "13:00:00", client_name: "Noa Gil" }),
        ]);
        fireEvent.click(screen.getByRole("button", { name: "1 más el 28 de diciembre" }));
        expect(onSelectDay).toHaveBeenCalledWith("2026-12-28");
        expect(screen.queryByText("Noa Gil")).not.toBeInTheDocument();
    });

    it("siete citas no pintan siete chips: dos y el resto en el día", () => {
        const { onSelectDay } = calendar(
            [1, 2, 3, 4, 5, 6, 7].map((id) =>
                appointment({
                    id,
                    start_time: `${String(8 + id).padStart(2, "0")}:00:00`,
                    client_name: `Cliente ${id}`,
                }),
            ),
        );
        expect(screen.getByText("Cliente 1")).toBeInTheDocument();
        expect(screen.getByText("Cliente 2")).toBeInTheDocument();
        expect(screen.queryByText("Cliente 3")).not.toBeInTheDocument();
        expect(screen.queryByText("Cliente 7")).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "5 más el 28 de diciembre" }));
        expect(onSelectDay).toHaveBeenCalledWith("2026-12-28");
    });

    it("en la celda las vivas van antes que las canceladas", () => {
        calendar([
            appointment({
                id: 1,
                status: "cancelled",
                start_time: "09:00:00",
                client_name: "Ana Ruiz",
            }),
            appointment({ id: 2, start_time: "18:00:00", client_name: "Lia Costa" }),
            appointment({ id: 3, start_time: "19:00:00", client_name: "Noa Gil" }),
        ]);
        const chips = screen.getAllByRole("button", { name: /Abrir cita:/ });
        expect(chips[0]).toHaveAccessibleName("Abrir cita: 18:00, Lia Costa, Entrenamiento, Agendada");
        expect(chips[1]).toHaveAccessibleName("Abrir cita: 19:00, Noa Gil, Entrenamiento, Agendada");
        expect(screen.queryByText("Ana Ruiz")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "1 cancelada el 28 de diciembre" })).toHaveTextContent(
            "1 cancelada",
        );
    });

    it("si lo oculto está todo cancelado, el resto lo dice", () => {
        calendar(
            [1, 2, 3, 4, 5, 6, 7].map((id) =>
                appointment({
                    id,
                    status: "cancelled",
                    start_time: `${String(8 + id).padStart(2, "0")}:00:00`,
                    client_name: `Cliente ${id}`,
                }),
            ),
        );
        const more = screen.getByRole("button", { name: "5 canceladas el 28 de diciembre" });
        expect(more).toHaveTextContent("5 canceladas");
        expect(more.getAttribute("aria-label")?.startsWith("5 canceladas")).toBe(true);
    });

    it("si entre lo oculto hay una viva, sigue diciendo N más", () => {
        calendar([
            appointment({ id: 1, start_time: "09:00:00", client_name: "Lia Costa" }),
            appointment({ id: 2, start_time: "11:00:00", client_name: "Ana Ruiz" }),
            appointment({
                id: 3,
                status: "cancelled",
                start_time: "13:00:00",
                client_name: "Noa Gil",
            }),
            appointment({ id: 4, start_time: "15:00:00", client_name: "Eva Sol" }),
        ]);
        expect(screen.getByRole("button", { name: "2 más el 28 de diciembre" })).toHaveTextContent("2 más");
    });

    it("un día solo con canceladas lo dice al elegirlo", () => {
        calendar([
            appointment({
                status: "cancelled",
                start_time: "18:00:00",
                client_name: "Ana Ruiz",
            }),
        ]);
        expect(
            screen.getByRole("button", { name: "Ver el 28 de diciembre, 1 cancelada" }),
        ).toBeInTheDocument();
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
