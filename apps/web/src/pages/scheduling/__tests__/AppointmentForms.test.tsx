/**
 * AppointmentForms.test.tsx — Nueva y Editar cita: elegir hora, avisar del choque y cambiar el estado.
 * Contexto: las reglas están en shared; aquí se comprueba que las dos pantallas las aplican.
 * @author Frontend Team
 * @since 9.2.0
 */

import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Link, Outlet, RouterProvider, createMemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
    clients: vi.fn(),
    client: vi.fn(),
    session: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    slots: vi.fn(),
    clash: vi.fn(),
    availability: vi.fn(),
    success: vi.fn(),
    profile: vi.fn(),
}));

// El router de verdad: salir con algo escrito es lo que se prueba.
vi.mock("react-router-dom", () => vi.importActual<typeof import("react-router-dom")>("react-router-dom"));
vi.mock("react-redux", () => ({ useSelector: () => ({ user: { role: "trainer" } }) }));
vi.mock("@/hooks/athlete/useIsLgViewport", () => ({ useIsLgViewport: () => true }));
vi.mock("@/components/ui/feedback", async (original) => ({
    ...(await original<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: api.success, showError: vi.fn() }),
}));
vi.mock("@nexia/shared/api/trainerApi", async (original) => ({
    ...(await original<object>()),
    useGetCurrentTrainerProfileQuery: api.profile,
}));
vi.mock("@nexia/shared/api/clientsApi", async (original) => ({
    ...(await original<object>()),
    useGetTrainerClientsQuery: api.clients,
    useGetClientQuery: api.client,
}));
vi.mock("@nexia/shared/api/schedulingApi", async (original) => ({
    ...(await original<object>()),
    useGetScheduledSessionQuery: api.session,
    useGetTrainerAvailabilityQuery: api.availability,
    useCreateScheduledSessionMutation: () => [api.create, {}],
    useUpdateScheduledSessionMutation: () => [api.update, {}],
    useGetAvailableSlotsMutation: () => [api.slots],
    useCheckSchedulingConflictMutation: () => [api.clash],
}));

import { EditScheduledSessionPage } from "../EditScheduledSessionPage";
import { NewScheduledSessionPage } from "../NewScheduledSessionPage";

const DAY = "2099-12-28";
/** Lo que marca el reloj ese día en España. */
const clockAt = (clock: string) => vi.setSystemTime(new Date(`${DAY}T${clock}:00+01:00`));
const LIA = { id: 5, nombre: "Lia", apellidos: "Costa", mail: "lia@example.com" };
const APPOINTMENT = {
    id: 7,
    trainer_id: 34,
    client_id: 5,
    client_name: "Lia Costa",
    scheduled_date: DAY,
    start_time: "10:00:00",
    end_time: "11:00:00",
    duration_minutes: 60,
    session_type: "training",
    status: "scheduled",
    notes: null,
    location: null,
    meeting_link: null,
};
const CLASH = { ...APPOINTMENT, id: 9, client_name: "Lucía Gómez", start_time: "12:00:00", end_time: "13:00:00" };

const answers = (value: unknown) => ({ unwrap: () => Promise.resolve(value) });
const fails = (error: unknown) => ({ unwrap: () => Promise.reject(error) });
const slotsAt = (...hours: string[]) => ({
    available_slots: hours.map((hour) => ({ start_time: `${hour}:00`, end_time: `${hour}:59`, duration_minutes: 60 })),
});
const button = (name: string) => screen.getByRole("button", { name });

/** Las horas y el choque contestan al momento: la pantalla se mira ya asentada. */
const settled = async (view: ReturnType<typeof render>) => {
    await act(async () => undefined);
    return view;
};
/** La página con un menú al lado y otra pantalla detrás, para salir por cualquier sitio. */
const openAt = async (path: string) => {
    const router = createMemoryRouter(
        [
            {
                element: (
                    <>
                        <Link to="/dashboard/clients">Clientes</Link>
                        <Outlet />
                    </>
                ),
                children: [
                    { path: "/dashboard/clients", element: <p>Lista de clientes</p> },
                    { path: "/dashboard/scheduling", element: <p>Agenda</p> },
                    { path: "/dashboard/scheduling/new", element: <NewScheduledSessionPage /> },
                    { path: "/dashboard/scheduling/:id/edit", element: <EditScheduledSessionPage /> },
                ],
            },
        ],
        { initialEntries: ["/dashboard/clients", path] },
    );
    const view = await settled(render(<RouterProvider router={router} future={{ v7_startTransition: true }} />));
    return { ...view, router };
};
const openNew = (query = `date=${DAY}&clientId=5`) => openAt(`/dashboard/scheduling/new?${query}`);
const isAtAgenda = () => screen.findByText("Agenda");
const hasNotLeft = () => expect(screen.getByLabelText("Notas")).toBeInTheDocument();
const openEdit = (changes: object = {}) => {
    api.session.mockReturnValue({ data: { ...APPOINTMENT, ...changes }, isFetching: false, isError: false });
    return openAt("/dashboard/scheduling/7/edit");
};
const sent = () => api.update.mock.calls[0][0] as { sessionId: number; data: Record<string, unknown> };

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    clockAt("20:00");
    // jsdom no lo tiene.
    Element.prototype.scrollIntoView = vi.fn();
    Object.values(api).forEach((mock) => mock.mockReset());
    api.clients.mockReturnValue({ data: { items: [LIA], has_more: false }, isFetching: false, isError: false });
    api.client.mockImplementation((_id: number, options?: { skip?: boolean }) => ({ data: options?.skip ? undefined : LIA }));
    api.availability.mockReturnValue({ data: [{ is_recurring: true }], isLoading: false });
    api.profile.mockReturnValue({ data: { id: 34 }, isLoading: false });
    api.create.mockReturnValue(answers({}));
    api.update.mockReturnValue(answers({}));
    api.slots.mockReturnValue(answers(slotsAt("09:00", "10:00", "17:00")));
    api.clash.mockReturnValue(answers({ has_conflict: false, conflicts: [], available: true }));
});

afterEach(() => {
    vi.useRealTimers();
});

describe("Nueva cita", () => {
    it("no trae hora puesta ni lugar, y dice qué falta sin crear nada", async () => {
        await openNew(`date=${DAY}`);
        await screen.findByRole("button", { name: "09:00" });
        expect(screen.getByText("Elige a quién es la cita")).toBeInTheDocument();
        expect(screen.getByText("Sin cliente no se puede crear.")).toBeInTheDocument();
        expect(screen.getByLabelText("Lugar")).toHaveTextContent("Sin indicar");
        fireEvent.click(button("Crear cita"));
        expect(screen.getByText("Elige una hora.")).toBeInTheDocument();
        expect(screen.getByText("Elige un cliente.")).toBeInTheDocument();
        expect(api.create).not.toHaveBeenCalled();
    });

    it("crea la cita con la hora tocada y la duración elegida", async () => {
        await openNew();
        fireEvent.click(button("90 minutos"));
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText("Estás libre el lunes, 28 de diciembre, de 17:00 a 18:30.")).toBeInTheDocument();
        fireEvent.click(button("Crear cita"));
        await waitFor(() => expect(api.create).toHaveBeenCalled());
        expect(api.create.mock.calls[0][0]).toMatchObject({
            trainer_id: 34,
            client_id: 5,
            scheduled_date: DAY,
            start_time: "17:00",
            end_time: "18:30",
            duration_minutes: 90,
            location: null,
        });
        expect(await isAtAgenda()).toBeInTheDocument();
    });

    it("dice con quién y a qué horas se solapa, y no deja crearla", async () => {
        api.clash.mockReturnValue(answers({ has_conflict: true, conflicts: [CLASH], available: false }));
        await openNew();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText("Se solapa con la cita de Lucía Gómez, de 12:00 a 13:00.")).toBeInTheDocument();
        expect(button("Crear cita")).toBeDisabled();
    });

    it("si no se puede comprobar lo dice, no la da por libre y se puede reintentar", async () => {
        api.clash.mockReturnValueOnce(fails({ status: 500 }));
        await openNew();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText("No se ha podido comprobar si estás libre.")).toBeInTheDocument();
        expect(screen.queryByText(/^Estás libre/)).not.toBeInTheDocument();
        fireEvent.click(button("Reintentar"));
        expect(await screen.findByText("Estás libre el lunes, 28 de diciembre, de 17:00 a 18:00.")).toBeInTheDocument();
    });

    it("sin horario puesto lo dice y deja poner la hora a mano", async () => {
        api.availability.mockReturnValue({ data: [], isLoading: false });
        api.slots.mockReturnValue(answers(slotsAt()));
        await openNew();
        expect(await screen.findByText(/Aún no has indicado a qué horas trabajas/)).toBeInTheDocument();
        fireEvent.click(button("Hora de inicio"));
        fireEvent.click(screen.getByRole("option", { name: "11:00" }));
        fireEvent.click(button("Crear cita"));
        await waitFor(() => expect(api.create).toHaveBeenCalled());
        expect(api.create.mock.calls[0][0]).toMatchObject({ start_time: "11:00", end_time: "12:00" });
    });

    it("«Otra duración» acepta los minutos escritos y vacía no se guarda", async () => {
        await openNew();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        fireEvent.click(button("Otra duración"));
        fireEvent.change(screen.getByLabelText("Minutos que dura"), { target: { value: "" } });
        fireEvent.click(button("Crear cita"));
        expect(screen.getByText("Escribe cuántos minutos dura.")).toBeInTheDocument();
        expect(api.create).not.toHaveBeenCalled();
        fireEvent.change(screen.getByLabelText("Minutos que dura"), { target: { value: "75" } });
        expect(await screen.findByText("Estás libre el lunes, 28 de diciembre, de 17:00 a 18:15.")).toBeInTheDocument();
    });

    it("si falla la búsqueda de clientes lo dice sin quitar lo escrito", async () => {
        await openNew();
        api.clients.mockReturnValue({ data: undefined, isFetching: false, isError: true, error: { status: 500 } });
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
        expect((await screen.findAllByRole("alert")).length).toBeGreaterThan(0);
        expect(screen.getByLabelText("Notas")).toHaveValue("Rodilla");
    });

    it("sin ficha de entrenador lo dice en español, y editar una cita ajena sigue abriendo", async () => {
        api.profile.mockReturnValue({ isError: true, error: { status: 404, data: { detail: "Trainer not found" } } });
        const view = await openNew();
        expect(screen.getByRole("alert")).toHaveTextContent(/ficha de entrenador/);
        view.unmount();
        await openEdit();
        expect(screen.getByText(/Es la agenda de otro entrenador/)).toBeInTheDocument();
    });

    it("«Cancelar» es de la app y no borra nada", async () => {
        await openNew();
        expect(button("Cancelar").className).toMatch(/text-primary/);
        expect(button("Cancelar").className).not.toMatch(/destructive/);
    });

    it("salir con algo escrito pregunta antes; sin escribir nada, no", async () => {
        const view = await openNew();
        fireEvent.click(button("Cancelar"));
        expect(await isAtAgenda()).toBeInTheDocument();
        view.unmount();

        await openNew();
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
        for (const exit of ["Cancelar", "Volver a la agenda"]) {
            fireEvent.click(button(exit));
            const asked = await screen.findByRole("dialog");
            expect(asked).toHaveTextContent("Tienes cambios sin guardar");
            hasNotLeft();
            fireEvent.click(within(asked).getByRole("button", { name: "Seguir editando" }));
            await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        }
        expect(screen.getByLabelText("Notas")).toHaveValue("Rodilla");
        fireEvent.click(button("Cancelar"));
        fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Salir sin guardar" }));
        expect(await isAtAgenda()).toBeInTheDocument();
    });

    it("el resumen es solo de escritorio: en móvil y tableta repite lo que se acaba de ver", async () => {
        await openNew();
        expect(screen.getByRole("complementary", { name: "Resumen" })).toHaveClass("hidden", "lg:block");
    });

    it("un rechazo del servidor se enseña y la cita sigue escrita", async () => {
        api.create.mockReturnValue(fails({ status: 409, data: { detail: "Ya hay una cita a esa hora." } }));
        await openNew();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        fireEvent.click(button("Crear cita"));
        expect(await screen.findByText("Ya hay una cita a esa hora.")).toBeInTheDocument();
        hasNotLeft();
    });
});

describe("Editar cita", () => {
    it("no repite el cliente en el subtítulo ni lo deja cambiar", async () => {
        await openEdit();
        const who = screen.getByRole("region", { name: "Con quién" });
        expect(within(who).getByText("Lia Costa")).toBeInTheDocument();
        expect(within(who).queryByRole("button")).not.toBeInTheDocument();
        expect(screen.queryByText(/^Con Lia/)).not.toBeInTheDocument();
    });

    it.each([
        ["scheduled", ["Marcar como completada", "Confirmar", "Cancelar cita"]],
        ["confirmed", ["Marcar como completada", "Quitar confirmación", "Cancelar cita"]],
        ["completed", ["Volver a agendada", "Cancelar cita"]],
        ["cancelled", ["Volver a agendar"]],
    ])("una cita %s ofrece sus acciones", async (status, labels) => {
        await openEdit({ status });
        const area = screen.getByRole("region", { name: "Estado" });
        expect(within(area).getAllByRole("button").map((item) => item.textContent)).toEqual(labels);
    });

    it("completarla guarda también lo escrito y se queda para poder deshacer", async () => {
        await openEdit();
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Buen ritmo" } });
        fireEvent.click(button("Marcar como completada"));
        await waitFor(() => expect(api.success).toHaveBeenCalledWith("Cita completada. También se han guardado tus cambios."));
        expect(sent()).toMatchObject({ sessionId: 7, data: { status: "completed", notes: "Buen ritmo" } });
        hasNotLeft();
    });

    it("sin cambios no dice que haya guardado ninguno", async () => {
        await openEdit();
        fireEvent.click(button("Confirmar"));
        await waitFor(() => expect(api.success).toHaveBeenCalledWith("Cita confirmada."));
    });

    it("tras «Confirmar» el botón desaparece y el foco pasa a «Estado»", async () => {
        const { router } = await openEdit();
        button("Confirmar").focus();
        api.session.mockReturnValue({ data: { ...APPOINTMENT, status: "confirmed" }, isFetching: false, isError: false });
        await act(() => router.navigate("/dashboard/scheduling/7/edit?leida=1"));
        expect(button("Quitar confirmación")).toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole("heading", { name: "Estado" })).toHaveFocus());
    });

    it("con la hora cambiada avisa antes de que el botón de estado también la guarda", async () => {
        await openEdit();
        expect(screen.queryByText(/se guarda también/)).not.toBeInTheDocument();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText(/se guarda también lo que has cambiado/)).toBeInTheDocument();
        await screen.findByText(/^Estás libre el/);
        fireEvent.click(button("Marcar como completada"));
        await waitFor(() => expect(sent().data).toMatchObject({ status: "completed", start_time: "17:00" }));
        expect(api.success).toHaveBeenCalledWith("Cita completada. También se han guardado tus cambios.");
    });

    it("cancelar con cambios dice que esos no se guardan, y siguen escritos", async () => {
        await openEdit();
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
        fireEvent.click(button("Cancelar cita"));
        const asked = await screen.findByRole("dialog");
        expect(asked).toHaveTextContent("Lo que has cambiado no se guarda, pero sigue en la pantalla.");
        fireEvent.click(within(asked).getByRole("button", { name: "Cancelar cita" }));
        await waitFor(() => expect(sent().data).toEqual({ status: "cancelled" }));
        expect(screen.getByLabelText("Notas")).toHaveValue("Rodilla");
    });

    it("volver al calendario con cambios pregunta; «Descartar» ya lo dice y sale", async () => {
        await openEdit();
        fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
        fireEvent.click(button("Volver a la agenda"));
        expect(await screen.findByRole("dialog")).toHaveTextContent("Tienes cambios sin guardar");
        hasNotLeft();
        fireEvent.click(button("Seguir editando"));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(button("Descartar").className).toMatch(/text-primary/);
        fireEvent.click(button("Descartar"));
        expect(await isAtAgenda()).toBeInTheDocument();
    });

    it("antes de su hora no se completa y dice cuándo se podrá", async () => {
        clockAt("09:59");
        await openEdit();
        expect(button("Marcar como completada")).toBeDisabled();
        expect(screen.getByText("Podrás completarla cuando llegue su hora: lunes, 28 de diciembre, a las 10:00.")).toBeInTheDocument();
        expect(button("Confirmar")).toBeEnabled();
        expect(button("Cancelar cita")).toBeEnabled();
    });

    it("el botón se enciende solo al llegar la hora", async () => {
        vi.useRealTimers();
        vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
        clockAt("09:59");
        await openEdit();
        expect(button("Marcar como completada")).toBeDisabled();
        act(() => {
            vi.advanceTimersByTime(90_000);
        });
        expect(button("Marcar como completada")).toBeEnabled();
    });

    it("cuenta la hora elegida, no la guardada", async () => {
        clockAt("12:00");
        await openEdit();
        expect(button("Marcar como completada")).toBeEnabled();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        await waitFor(() => expect(button("Marcar como completada")).toBeDisabled());
        expect(screen.getByText(/a las 17:00\.$/)).toBeInTheDocument();
    });

    it("una completada no se guarda en una hora por llegar, pero sí se puede volver a agendar ahí", async () => {
        clockAt("12:00");
        await openEdit({ status: "completed" });
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText(/Está completada y esa hora aún no ha llegado/)).toBeInTheDocument();
        expect(button("Guardar cambios")).toBeDisabled();
        fireEvent.click(button("Volver a agendada"));
        await waitFor(() => expect(sent().data).toMatchObject({ status: "scheduled", start_time: "17:00" }));
    });

    it("una que ya estaba completada antes de su hora deja corregir sus notas", async () => {
        clockAt("08:00");
        await openEdit({ status: "completed" });
        expect(button("Guardar cambios")).toBeEnabled();
    });

    it("cancelar pide confirmación y solo cancela", async () => {
        await openEdit();
        fireEvent.click(button("Cancelar cita"));
        expect(api.update).not.toHaveBeenCalled();
        fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Cancelar cita" }));
        await waitFor(() => expect(api.success).toHaveBeenCalledWith("Cita cancelada."));
        expect(sent()).toEqual({ sessionId: 7, data: { status: "cancelled" } });
    });

    it("guardar no toca el estado y vuelve a la agenda", async () => {
        await openEdit();
        fireEvent.click(button("45 minutos"));
        fireEvent.click(button("Guardar cambios"));
        expect(await isAtAgenda()).toBeInTheDocument();
        expect(sent().data).toMatchObject({ end_time: "10:45", duration_minutes: 45 });
        expect(sent().data).not.toHaveProperty("status");
    });

    it("la propia cita no cuenta como choque ni ocupa su hora", async () => {
        await openEdit();
        await waitFor(() => expect(api.clash).toHaveBeenCalled());
        expect(api.clash.mock.calls[0][0]).toMatchObject({ exclude_session_id: 7 });
        expect(api.slots.mock.calls[0][0]).toMatchObject({ exclude_session_id: 7 });
    });

    it("si ya chocaba avisa, pero deja guardar las notas; al moverla a otra ocupada, no", async () => {
        api.clash.mockReturnValue(answers({ has_conflict: true, conflicts: [CLASH], available: false }));
        await openEdit();
        expect(await screen.findByText(/^Se solapa con la cita/)).toBeInTheDocument();
        expect(button("Guardar cambios")).toBeEnabled();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        await waitFor(() => expect(api.clash).toHaveBeenCalledTimes(2));
        await waitFor(() => expect(button("Guardar cambios")).toBeDisabled());
    });

    it("de su propia hora no dice que esté libre; al moverla, sí", async () => {
        await openEdit();
        expect(screen.queryByText(/^Estás libre/)).not.toBeInTheDocument();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        expect(await screen.findByText("Estás libre el lunes, 28 de diciembre, de 17:00 a 18:00.")).toBeInTheDocument();
    });

    it("una cancelada cuya hora ya tiene otra cita dice cuál, y no se vuelve a agendar ahí", async () => {
        api.clash.mockReturnValue(answers({ has_conflict: true, conflicts: [CLASH], available: false }));
        await openEdit({ status: "cancelled" });
        expect(screen.getByText("Se solapa con la cita de Lucía Gómez, de 12:00 a 13:00.")).toBeInTheDocument();
        expect(button("Volver a agendar")).toBeDisabled();
        expect(screen.getByText(/Elige otra para poder agendarla/)).toBeInTheDocument();
        expect(button("Guardar cambios")).toBeEnabled();
    });

    it("movida a una hora ocupada no se confirma, pero sí se completa", async () => {
        api.clash.mockReturnValue(answers({ has_conflict: true, conflicts: [CLASH], available: false }));
        await openEdit();
        fireEvent.click(await screen.findByRole("button", { name: "17:00" }));
        await waitFor(() => expect(button("Confirmar")).toBeDisabled());
        fireEvent.click(button("Marcar como completada"));
        await waitFor(() => expect(sent().data).toMatchObject({ status: "completed", start_time: "17:00" }));
    });

    it("una cita que no existe se dice en español", async () => {
        api.session.mockReturnValue({ isError: true, error: { status: 404, data: { detail: "Scheduled session not found" } } });
        await openAt("/dashboard/scheduling/7/edit");
        expect(screen.getByText("No encontramos esta cita.")).toBeInTheDocument();
    });

    it("una cita cancelada con su hora libre se puede volver a agendar", async () => {
        await openEdit({ status: "cancelled" });
        fireEvent.click(button("Volver a agendar"));
        await waitFor(() => expect(sent().data).toMatchObject({ status: "scheduled" }));
    });

    it("de otro entrenador no se piden sus horas, y se dice", async () => {
        await openEdit({ trainer_id: 99 });
        expect(screen.getByText(/Es la agenda de otro entrenador/)).toBeInTheDocument();
        expect(api.slots).not.toHaveBeenCalled();
        expect(api.clash).not.toHaveBeenCalled();
    });

    it("un lugar escrito a mano se enseña y no se pierde al guardar", async () => {
        await openEdit({ location: "Sala 2" });
        expect(screen.getByLabelText("Lugar")).toHaveTextContent("Sala 2");
        fireEvent.click(button("Guardar cambios"));
        await waitFor(() => expect(sent().data).toMatchObject({ location: "Sala 2" }));
    });
});

describe("salir con algo escrito", () => {
    const write = () => fireEvent.change(screen.getByLabelText("Notas"), { target: { value: "Rodilla" } });
    const answer = async (name: string) =>
        fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name }));

    it("por el menú pregunta, y al aceptar va adonde se había pulsado", async () => {
        await openEdit();
        write();
        fireEvent.click(screen.getByRole("link", { name: "Clientes" }));
        await answer("Seguir editando");
        expect(screen.getByLabelText("Notas")).toHaveValue("Rodilla");
        fireEvent.click(screen.getByRole("link", { name: "Clientes" }));
        await answer("Salir sin guardar");
        expect(await screen.findByText("Lista de clientes")).toBeInTheDocument();
    });

    it("con «atrás» también pregunta, en Nueva y en Editar", async () => {
        for (const open of [openNew, openEdit]) {
            const { router, unmount } = await open();
            write();
            await act(() => router.navigate(-1));
            await answer("Seguir editando");
            hasNotLeft();
            unmount();
        }
    });

    it("al cerrar la pestaña avisa el navegador, y sin cambios no", async () => {
        await openEdit();
        const close = () => {
            const event = new Event("beforeunload", { cancelable: true });
            window.dispatchEvent(event);
            return event.defaultPrevented;
        };
        expect(close()).toBe(false);
        write();
        expect(close()).toBe(true);
    });

    it("sin cambios se sale sin preguntar", async () => {
        await openEdit();
        fireEvent.click(screen.getByRole("link", { name: "Clientes" }));
        expect(await screen.findByText("Lista de clientes")).toBeInTheDocument();
    });
});
