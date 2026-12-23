/**
 * AppointmentHandoverBlock.test.tsx — Resolver las citas que coinciden antes de guardar.
 * Contexto: hook, reglas y componentes reales; el servidor es una función que responde como él.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AppointmentDecision, FutureAppointment } from "@nexia/shared";
import { useAppointmentHandover } from "@/hooks/organization/useAppointmentHandover";
import { render } from "@/test-utils/render";
import { AppointmentHandoverBlock } from "../AppointmentHandoverBlock";
import { CLASH, appointment } from "./appointmentFixtures";

interface Asked {
    trainerId: number | null;
    appointments: AppointmentDecision[];
}

const net = vi.hoisted(() => ({
    rows: [] as unknown[],
    reject: null as unknown,
    /** Hora a la que el entrenador nuevo tampoco está libre. */
    taken: null as string | null,
    asked: vi.fn(),
}));

/** Como el servidor: lo decidido cambia la cita, y a otra hora ya no coincide. */
function answer(asked: Asked): FutureAppointment[] {
    return (net.rows as FutureAppointment[]).map((row) => {
        const decision = asked.appointments.find((item) => item.kind === row.kind && item.id === row.id);
        if (decision == null) return row;
        if (decision.action === "cancel") return { ...row, action: "cancel", clash: null };
        const [hour, minutes] = decision.start.split(":");
        const ends = `${String(Number(hour) + 1).padStart(2, "0")}:${minutes}`;
        return {
            ...row,
            action: "move",
            clash: decision.start === net.taken ? CLASH : null,
            before: row.starts_at,
            before_ends: row.ends_at,
            starts_at: `${decision.day}T${decision.start}:00+01:00`,
            ends_at: `${decision.day}T${ends}:00+01:00`,
        };
    });
}

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useGetFutureAppointmentsQuery: (arg: Asked, options: { skip: boolean }) => ({
        currentData: options.skip ? undefined : answer(arg),
        isError: false,
        isFetching: false,
        refetch: vi.fn(),
    }),
    useLazyGetFutureAppointmentsQuery: () => [
        (arg: Asked) => {
            net.asked(arg);
            return {
                unwrap: () => (net.reject == null ? Promise.resolve(answer(arg)) : Promise.reject(net.reject)),
            };
        },
    ],
}));

function Screen({ trainerId = 57, name = "Bruno Gil" }: { trainerId?: number; name?: string | null }) {
    const handover = useAppointmentHandover({ orgId: 49, clientIds: [1, 2], trainerId, active: true });
    return (
        <>
            <AppointmentHandoverBlock handover={handover} purpose="reasignar" trainerName={name} />
            <button type="button" disabled={!handover.ready}>
                Guardar
            </button>
            <p data-testid="sent">{JSON.stringify(handover.decisions)}</p>
        </>
    );
}

const save = () => screen.getByRole("button", { name: "Guardar" });
const sent = () => JSON.parse(screen.getByTestId("sent").textContent ?? "null") as unknown;

describe("AppointmentHandoverBlock", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.reject = null;
        net.taken = null;
        net.rows = [appointment({ id: 7, clash: CLASH }), appointment({ id: 8, starts_at: "2027-01-04T09:00:00+01:00", ends_at: "2027-01-04T10:00:00+01:00" })];
    });

    it("no deja guardar mientras una coincida, y no dice de quién es la otra", () => {
        render(<Screen />);
        expect(screen.getByText("Bruno Gil no está libre (1)")).toBeInTheDocument();
        expect(screen.getByText("Resuelve esta cita para poder reasignar.")).toBeInTheDocument();
        expect(screen.getByText("Bruno Gil tiene otra cita de 10:30 a 11:30")).toBeInTheDocument();
        expect(screen.getByText("Pasan a Bruno Gil (1)")).toBeInTheDocument();
        expect(save()).toBeDisabled();
    });

    it("cancelar la resuelve, deja el foco en el grupo y se puede deshacer", async () => {
        render(<Screen />);
        fireEvent.click(screen.getByRole("button", { name: /^Cancelar cita/ }));
        expect(await screen.findByText("Se cancela al reasignar")).toBeInTheDocument();
        expect(save()).toBeEnabled();
        expect(sent()).toEqual([{ kind: "session", id: 7, action: "cancel" }]);
        await waitFor(() => expect(screen.getByText("Citas que cambian (1)")).toHaveFocus());
        fireEvent.click(screen.getByRole("button", { name: /^Deshacer/ }));
        expect(await screen.findByText("Bruno Gil no está libre (1)")).toBeInTheDocument();
        expect(save()).toBeDisabled();
    });

    it("cambiar la hora se hace en la fila y enseña la de antes", async () => {
        render(<Screen />);
        fireEvent.click(screen.getByRole("button", { name: /^Cambiar hora/ }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Usar esta hora" })).toBeDisabled();
        fireEvent.change(screen.getByLabelText("Hora de inicio"), { target: { value: "12:15" } });
        fireEvent.click(screen.getByRole("button", { name: "Usar esta hora" }));
        expect(await screen.findByText("Mar 29 dic, 12:15 a 13:15")).toBeInTheDocument();
        expect(screen.getByText("Antes: mar 29 dic, 10:00 a 11:00")).toBeInTheDocument();
        expect(sent()).toEqual([{ kind: "session", id: 7, action: "move", day: "2026-12-29", start: "12:15" }]);
        expect(save()).toBeEnabled();
    });

    it("una hora que el servidor no acepta se dice en su fila y no se guarda", async () => {
        render(<Screen />);
        net.reject = { status: 422, data: { detail: "La nueva hora ya ha pasado." } };
        fireEvent.click(screen.getByRole("button", { name: /^Cambiar hora/ }));
        fireEvent.change(screen.getByLabelText("Hora de inicio"), { target: { value: "08:00" } });
        fireEvent.click(screen.getByRole("button", { name: "Usar esta hora" }));
        const row = (await screen.findByRole("alert")).closest("li") as HTMLElement;
        expect(within(row).getByText("La nueva hora ya ha pasado.")).toBeInTheDocument();
        expect(screen.getByLabelText("Hora de inicio")).toHaveValue("08:00");
        expect(sent()).toEqual([]);
        expect(save()).toBeDisabled();
    });

    it("una hora que también choca deja el editor abierto y no cuenta como resuelta", async () => {
        net.taken = "10:45";
        render(<Screen />);
        fireEvent.click(screen.getByRole("button", { name: /^Cambiar hora/ }));
        fireEvent.change(screen.getByLabelText("Hora de inicio"), { target: { value: "10:45" } });
        fireEvent.click(screen.getByRole("button", { name: "Usar esta hora" }));
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "A esa hora tampoco. Bruno Gil tiene otra cita de 10:30 a 11:30",
        );
        expect(screen.getByLabelText("Hora de inicio")).toHaveValue("10:45");
        expect(screen.queryByText("Bruno Gil tiene otra cita de 10:30 a 11:30")).not.toBeInTheDocument();
        expect(sent()).toEqual([]);
        fireEvent.change(screen.getByLabelText("Hora de inicio"), { target: { value: "12:15" } });
        fireEvent.click(screen.getByRole("button", { name: "Usar esta hora" }));
        expect(await screen.findByText("Citas que cambian (1)")).toBeInTheDocument();
        expect(save()).toBeEnabled();
    });

    it("con otro entrenador se empieza de cero", async () => {
        const view = render(<Screen />);
        fireEvent.click(screen.getByRole("button", { name: /^Cancelar cita/ }));
        await screen.findByText("Se cancela al reasignar");
        view.rerender(<Screen trainerId={56} name="Alba" />);
        expect(sent()).toEqual([]);
        expect(screen.getByText("Alba no está libre (1)")).toBeInTheDocument();
    });

    it("sin nombre habla de la agenda de quien lo hace", () => {
        render(<Screen name={null} />);
        expect(screen.getByText("No estás libre (1)")).toBeInTheDocument();
        expect(screen.getByText("Tienes otra cita de 10:30 a 11:30")).toBeInTheDocument();
        expect(screen.getByText("Vuelven a tu agenda (1)")).toBeInTheDocument();
    });

    it("con varios clientes dice de quién es cada una y pliega las que pasan", () => {
        net.rows = Array.from({ length: 7 }, (_, index) =>
            appointment({ id: index, client_id: index % 2, client_name: index % 2 ? "Lia Costa" : "Ana Ruiz" }),
        );
        render(<Screen />);
        expect(screen.getAllByText("Ana Ruiz · Entrenamiento · Gimnasio")).toHaveLength(3);
        expect(screen.getAllByRole("listitem")).toHaveLength(5);
        fireEvent.click(screen.getByRole("button", { name: "Ver las 7" }));
        expect(screen.getAllByRole("listitem")).toHaveLength(7);
    });
});
