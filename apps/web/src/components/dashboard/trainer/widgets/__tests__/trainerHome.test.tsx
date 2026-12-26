/**
 * trainerHome.test.tsx — Inicio del entrenador: atención, Hoy, clientes y actividad.
 * Cómo reproducir: pnpm -F web exec vitest run src/components/dashboard/trainer/widgets
 * Contexto: respuestas de red con MSW. Un fallo nunca puede leerse como «no hay nada».
 * Más de 400 líneas: es la tabla de casos del Inicio; partirla por widget duplicaría el día.
 */

import { act, screen, waitFor, within } from "@testing-library/react";
import { render as rtlRender } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { baseApi } from "@nexia/shared/api/baseApi";
import { render } from "@/test-utils/render";
import { createTestStore } from "@/test-utils/utils/store";
import { ToastProvider } from "@/components/ui/feedback";
import { server } from "@/test-utils/utils/msw";
import { clearRouterMocks, mockNavigate, setAuthenticatedUser } from "@/test-utils/mocks";
import { validTrainerUser } from "@/test-utils/fixtures/auth";
import { createMockClient } from "@/test-utils/fixtures/clients";
import type { FatigueAlert } from "@nexia/shared/types/training";
import type { ScheduledSession } from "@nexia/shared/types/scheduling";
import type { ClientListItem, RecentActivityItem } from "@nexia/shared/types/client";
import type { SessionOut } from "@nexia/shared/types/sessions";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import { TRAINER_HOME_COPY } from "@/components/dashboard/trainer/trainerHomePresentation";
import { ClientListCard } from "../ClientListCard";
import { PriorityAlertsWidget } from "../PriorityAlertsWidget";
import { RecentActivityWidget } from "../RecentActivityWidget";
import { TodaySessionsWidget } from "../TodaySessionsWidget";

const ALERTS = "*/fatigue/fatigue-alerts/unresolved/";
const failure = () => HttpResponse.json({ detail: "error" }, { status: 500 });

const alert = (id: number, severity: FatigueAlert["severity"], clientId = id): FatigueAlert => ({
    id,
    client_id: clientId,
    client_name: `Nombre${clientId} Prueba`,
    trainer_id: 1,
    fatigue_analysis_id: null,
    alert_type: "recovery_needed",
    severity,
    title: "",
    message: "",
    recommendations: null,
    is_read: false,
    is_resolved: false,
    resolved_at: null,
    resolved_by: null,
    resolution_notes: null,
    created_at: "2026-12-26T08:00:00",
    updated_at: "2026-12-26T08:00:00",
    is_active: true,
});

const appointment = (
    id: number,
    start: string,
    end: string,
    status: ScheduledSession["status"] = "scheduled",
): ScheduledSession => ({
    id,
    trainer_id: 1,
    client_id: 1,
    client_name: `Cliente ${id}`,
    scheduled_date: "2026-12-26",
    start_time: start,
    end_time: end,
    duration_minutes: 60,
    session_type: "training",
    status,
    notes: null,
    location: null,
    meeting_link: null,
    reminder_sent: false,
    created_at: "2026-12-24T08:00:00",
    updated_at: "2026-12-24T08:00:00",
    is_active: true,
});

const activity = (id: number): RecentActivityItem => ({
    id,
    type: "session_completed",
    actor_name: `Atleta ${id}`,
    description: "completó su sesión",
    timestamp: new Date().toISOString(),
    client_id: 1,
});

function respondRoster(count: number, hasMore = false) {
    server.use(
        http.get("*/trainers/:trainerId/clients", () =>
            HttpResponse.json({
                items: Array.from({ length: count }, (_, index) =>
                    createMockClient({ id: index + 1, nombre: `Nombre${index + 1}`, apellidos: "Prueba" }),
                ),
                total: count,
                page: 1,
                page_size: 50,
                has_more: hasMore,
            }),
        ),
    );
}

const respondAlerts = (alerts: FatigueAlert[]) => server.use(http.get(ALERTS, () => HttpResponse.json(alerts)));

const trainingSession = (
    partial: Partial<SessionOut> & Pick<SessionOut, "id" | "client_name">,
): SessionOut => ({
    session_name: "Fuerza",
    client_id: 1,
    client_initials: "DF",
    session_date: "2026-12-26",
    session_time: "13:00:00",
    session_type: "strength",
    status: "planned",
    planned_duration: 60,
    exercises_count: 1,
    session_kind: "training",
    training_plan_id: 10,
    created_at: "2026-12-26T08:00:00",
    updated_at: "2026-12-26T08:00:00",
    is_active: true,
    ...partial,
});

const checkIn = (sessionId: number, level: 1 | 2 | 3) => ({
    id: sessionId,
    client_id: 1,
    session_id: sessionId,
    pre_fatigue_level: level,
    risk_level: null,
    recommendations: null,
    analysis_date: "2026-12-26",
    created_at: "2026-12-26T08:00:00",
    updated_at: "2026-12-26T08:00:00",
});

const respondDay = (
    appointments: ScheduledSession[],
    sessions: SessionOut[] = [],
    checkIns: ReturnType<typeof checkIn>[] = [],
) =>
    server.use(
        http.get("*/scheduling/sessions", () => HttpResponse.json(appointments)),
        http.get("*/sessions", () => HttpResponse.json({ items: sessions, total: sessions.length })),
        http.get("*/training-sessions/wellbeing-check-ins", () => HttpResponse.json({ items: checkIns })),
    );

beforeEach(() => {
    clearRouterMocks();
    setAuthenticatedUser(validTrainerUser);
    respondRoster(8);
});

describe("Requiere atención", () => {
    it("sin alertas dice que todo está en orden", async () => {
        respondAlerts([]);
        render(<PriorityAlertsWidget />);

        expect(await screen.findByText(TRAINER_HOME_COPY.alertsClearTitle)).toBeInTheDocument();
    });

    it("si fallan las alertas, lo dice y deja reintentar", async () => {
        server.use(http.get(ALERTS, failure));
        render(<PriorityAlertsWidget />);
        expect(await screen.findByText(TRAINER_HOME_COPY.alertsError)).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_HOME_COPY.alertsClearTitle)).not.toBeInTheDocument();

        respondAlerts([]);
        await userEvent.click(screen.getByRole("button", { name: TRAINER_HOME_COPY.retry }));
        expect(await screen.findByText(TRAINER_HOME_COPY.alertsClearTitle)).toBeInTheDocument();
    });

    it("enseña tres, la crítica primero, y abre el resto en la misma franja", async () => {
        respondAlerts([alert(1, "high"), alert(2, "high"), alert(3, "high"), alert(4, "critical")]);
        render(<PriorityAlertsWidget />);

        const items = await screen.findAllByRole("listitem");
        expect(items).toHaveLength(3);
        expect(items[0]).toHaveTextContent("Nombre4 Prueba");
        expect(items[0]).toHaveTextContent("Crítica");
        expect(items[1]).toHaveTextContent("Alta");

        await userEvent.click(screen.getByRole("button", { name: TRAINER_HOME_COPY.showAll }));
        expect(screen.getAllByRole("listitem")).toHaveLength(4);
        expect(screen.getByRole("button", { name: TRAINER_HOME_COPY.showLess })).toHaveAttribute(
            "aria-expanded",
            "true",
        );
    });

    it("enseña una alerta grave ya leída, si sigue sin resolver", async () => {
        respondAlerts([{ ...alert(1, "high", 1), is_read: true, client_name: "Diana Flores Soto" }]);
        render(<PriorityAlertsWidget />);

        expect(await screen.findByText("Diana Flores Soto")).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_HOME_COPY.alertsClearTitle)).not.toBeInTheDocument();
    });

    it("nombra la alerta con el nombre del servidor aunque falle el directorio", async () => {
        server.use(http.get("*/trainers/:trainerId/clients", failure));
        respondAlerts([{ ...alert(1, "critical", 90), client_name: "Nora Vidal" }]);
        render(<PriorityAlertsWidget />);

        expect(await screen.findByText("Nora Vidal")).toBeInTheDocument();
        expect(screen.queryByText("Cliente #90")).not.toBeInTheDocument();
        expect(screen.queryByText(TRAINER_HOME_COPY.alertsError)).not.toBeInTheDocument();
    });
});

describe("Hoy", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 26, 11, 20));
    });
    afterEach(() => vi.useRealTimers());

    it("pliega lo hecho, marca la hora y dice cuánto falta para la siguiente", async () => {
        respondDay([
            appointment(1, "09:00:00", "10:00:00", "completed"),
            appointment(2, "12:00:00", "13:00:00", "confirmed"),
            appointment(3, "18:00:00", "19:00:00"),
        ]);
        render(<TodaySessionsWidget />);

        expect(await screen.findByText(/Ahora 11:20/)).toBeInTheDocument();
        expect(screen.getByText(/En 40 min · Entrenamiento/)).toBeInTheDocument();
        expect(screen.queryByText("Cliente 1")).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "1 completada" }));
        expect(screen.getByText("Cliente 1")).toBeInTheDocument();
    });

    it("destaca solo la que está en curso y avisa de la que pasó sin cerrar", async () => {
        respondDay([
            appointment(1, "09:00:00", "10:00:00"),
            appointment(2, "11:00:00", "12:00:00"),
            appointment(3, "13:00:00", "14:00:00"),
        ]);
        render(<TodaySessionsWidget />);

        const rowOf = async (name: string) => (await screen.findByText(name)).closest("button");
        expect(await rowOf("Cliente 1")).toHaveTextContent(TRAINER_HOME_COPY.overdue);
        expect(await rowOf("Cliente 2")).toHaveTextContent(TRAINER_HOME_COPY.current);
        expect(await rowOf("Cliente 2")).toHaveClass("border-primary/30");
        expect(await rowOf("Cliente 3")).toHaveTextContent("En 1 h 40 min");
        expect(await rowOf("Cliente 3")).not.toHaveClass("border-primary/30");
    });

    it("con todo hecho lo dice, en vez de dejar un hueco", async () => {
        respondDay([appointment(1, "09:00:00", "10:00:00", "completed")]);
        render(<TodaySessionsWidget />);

        expect(await screen.findByText(TRAINER_HOME_COPY.nothingPending)).toBeInTheDocument();
    });

    it("sin nada, ofrece crear una cita", async () => {
        respondDay([]);
        render(<TodaySessionsWidget />);

        expect(await screen.findByText(TRAINER_DASHBOARD_COPY.noTodayItems)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: TRAINER_DASHBOARD_COPY.newAppointment })).toHaveAttribute(
            "href",
            "/dashboard/scheduling/new",
        );
    });

    it("si faltan las citas lo avisa y no dice que el día está vacío", async () => {
        respondDay([]);
        server.use(http.get("*/scheduling/sessions", failure));
        render(<TodaySessionsWidget />);

        expect(await screen.findByText(TRAINER_HOME_COPY.appointmentsError)).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_DASHBOARD_COPY.noTodayItems)).not.toBeInTheDocument();
    });

    it("una sesión con plan dice Programa y una sin plan dice Fuera del plan", async () => {
        respondDay(
            [],
            [
                trainingSession({
                    id: 1,
                    client_id: 1,
                    client_name: "Diana Flores Soto",
                    session_time: "13:00:00",
                    training_plan_id: 10,
                }),
                trainingSession({
                    id: 2,
                    client_id: 2,
                    client_name: "Carlos Medina Vega",
                    session_time: null,
                    training_plan_id: null,
                }),
            ],
        );
        render(<TodaySessionsWidget />);

        expect(await screen.findByText("Diana Flores Soto")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Diana Flores Soto/ })).toHaveTextContent("Programa");
        expect(screen.getByRole("button", { name: /Carlos Medina Vega/ })).toHaveTextContent("Fuera del plan");
        expect(screen.getByRole("button", { name: /Carlos Medina Vega/ })).toHaveTextContent("Sin hora");
    });

    it("si el check-in nunca llegó, avisa en la tarjeta y no lo repite en cada fila", async () => {
        respondDay(
            [],
            [trainingSession({ id: 1, client_id: 1, client_name: "Diana Flores Soto" })],
        );
        server.use(http.get("*/training-sessions/wellbeing-check-ins", failure));
        render(<TodaySessionsWidget />);

        expect(await screen.findByText(TRAINER_HOME_COPY.checkInsError)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: TRAINER_HOME_COPY.retry })).toBeInTheDocument();
        expect(screen.queryByText("No se pudo cargar el check-in")).not.toBeInTheDocument();
        expect(screen.queryByText("Sin check-in")).not.toBeInTheDocument();
        expect(screen.getByText("Diana Flores Soto")).toBeInTheDocument();

        server.use(
            http.get("*/training-sessions/wellbeing-check-ins", () =>
                HttpResponse.json({ items: [checkIn(1, 2)] }),
            ),
        );
        await userEvent.click(screen.getByRole("button", { name: TRAINER_HOME_COPY.retry }));
        expect(await screen.findByText("Check-in: Normal")).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_HOME_COPY.checkInsError)).not.toBeInTheDocument();
    });
});

describe("Hoy check-ins en vivo", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 11, 26, 11, 20));
    });
    afterEach(() => vi.useRealTimers());

    it("si el sondeo falla después, la fila sigue enseñando el último check-in", async () => {
        respondDay(
            [],
            [trainingSession({ id: 1, client_id: 1, client_name: "Diana Flores Soto" })],
            [checkIn(1, 2)],
        );
        render(<TodaySessionsWidget />);

        await vi.waitFor(() => {
            expect(screen.getByText("Check-in: Normal")).toBeInTheDocument();
        });

        let failedPolls = 0;
        server.use(
            http.get("*/training-sessions/wellbeing-check-ins", () => {
                failedPolls += 1;
                return failure();
            }),
        );
        await act(async () => {
            await vi.advanceTimersByTimeAsync(60_000);
        });
        await vi.waitFor(() => expect(failedPolls).toBeGreaterThan(0));
        expect(screen.getByText("Check-in: Normal")).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_HOME_COPY.checkInsError)).not.toBeInTheDocument();
        expect(screen.queryByText("No se pudo cargar el check-in")).not.toBeInTheDocument();
    });

    it("si aparece una sesión nueva y fallan los check-ins, no dice Sin check-in", async () => {
        let sessions = [
            trainingSession({ id: 1, client_id: 1, client_name: "Diana Flores Soto" }),
        ];
        server.use(
            http.get("*/scheduling/sessions", () => HttpResponse.json([])),
            http.get("*/sessions", () => HttpResponse.json({ items: sessions, total: sessions.length })),
            http.get("*/training-sessions/wellbeing-check-ins", ({ request }) => {
                const ids = new URL(request.url).searchParams.get("session_ids") ?? "";
                if (ids.split(",").includes("2")) return failure();
                return HttpResponse.json({ items: [checkIn(1, 2)] });
            }),
        );

        const store = createTestStore();
        rtlRender(
            <Provider store={store}>
                <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <ToastProvider>
                        <TodaySessionsWidget />
                    </ToastProvider>
                </BrowserRouter>
            </Provider>,
        );

        await vi.waitFor(() => {
            expect(screen.getByText("Check-in: Normal")).toBeInTheDocument();
        });

        sessions = [
            trainingSession({ id: 1, client_id: 1, client_name: "Diana Flores Soto" }),
            trainingSession({
                id: 2,
                client_id: 2,
                client_name: "Carlos Medina Vega",
                session_time: null,
                training_plan_id: null,
            }),
        ];
        await act(async () => {
            store.dispatch(baseApi.util.invalidateTags([{ type: "TrainingSession", id: "LIST_1" }]));
        });

        await vi.waitFor(() => {
            expect(screen.getByText("Carlos Medina Vega")).toBeInTheDocument();
        });
        expect(screen.queryByText("Sin check-in")).not.toBeInTheDocument();
        expect(screen.getByText(TRAINER_HOME_COPY.checkInsError)).toBeInTheDocument();
        expect(screen.queryByText("No se pudo cargar el check-in")).not.toBeInTheDocument();
    });
});

describe("Mis clientes", () => {
    const client: ClientListItem = {
        id: 1,
        nombre: "Bruno",
        apellidos: "Mendoza López",
        mail: "bruno@test.com",
        fatigue_level: null,
        fatigue_level_numeric: null,
        adherence_percentage: null,
        last_satisfaction: null,
        satisfaction_level: null,
        last_satisfaction_date: null,
        avg_satisfaction_recent: null,
        satisfaction_trend: null,
    };

    it("sin adherencia dice «Sin datos» y no un cero", () => {
        render(<ClientListCard client={client} onClick={() => undefined} />);

        expect(screen.getByText(TRAINER_HOME_COPY.noAdherence)).toBeInTheDocument();
        expect(screen.getByText(TRAINER_HOME_COPY.noPlan)).toBeInTheDocument();
        expect(screen.queryByText(/0\s%/)).not.toBeInTheDocument();
    });

    it("un cero real sí se enseña", () => {
        render(
            <ClientListCard
                client={{ ...client, adherence_percentage: 0, active_plan_name: "Hipertrofia" }}
                onClick={() => undefined}
            />,
        );

        expect(screen.getByText("0\u00A0%", { normalizer: (text) => text })).toBeInTheDocument();
        expect(screen.getByText("Hipertrofia")).toBeInTheDocument();
    });
});

describe("Actividad reciente", () => {
    it("en el móvil enseña tres y abre el resto", async () => {
        server.use(
            http.get("*/clients/recent-activity", () =>
                HttpResponse.json({ items: [1, 2, 3, 4, 5].map(activity), total: 5 }),
            ),
        );
        render(<RecentActivityWidget />);

        const card = await screen.findByRole("region", { name: TRAINER_DASHBOARD_COPY.activityTitle });
        await waitFor(() => expect(within(card).getAllByRole("listitem")).toHaveLength(3));
        await userEvent.click(within(card).getByRole("button", { name: TRAINER_DASHBOARD_COPY.viewMoreActivity }));
        expect(within(card).getAllByRole("listitem")).toHaveLength(5);

        await userEvent.click(within(card).getByRole("button", { name: /Atleta 1/ }));
        expect(mockNavigate).toHaveBeenCalledWith("/dashboard/clients/1", expect.anything());
    });

    it("si falla la petición no dice que no hay actividad", async () => {
        server.use(http.get("*/clients/recent-activity", failure));
        render(<RecentActivityWidget />);

        expect(await screen.findByText(TRAINER_HOME_COPY.activityError)).toBeInTheDocument();
        expect(screen.queryByText(TRAINER_DASHBOARD_COPY.noActivity)).not.toBeInTheDocument();
    });
});

describe("Actividad reciente en vivo", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 11, 26, 11, 20, 10));
    });
    afterEach(() => vi.useRealTimers());

    it("el tiempo relativo avanza al cambiar de minuto", async () => {
        server.use(
            http.get("*/clients/recent-activity", () =>
                HttpResponse.json({
                    items: [
                        { ...activity(1), timestamp: new Date(2026, 11, 26, 11, 20, 10).toISOString() },
                    ],
                    total: 1,
                }),
            ),
        );
        render(<RecentActivityWidget />);

        await vi.waitFor(() => {
            expect(screen.getByText("Ahora")).toBeInTheDocument();
        });

        await act(async () => {
            await vi.advanceTimersByTimeAsync(110_000);
        });
        await vi.waitFor(() => {
            expect(screen.getByText("1 min")).toBeInTheDocument();
        });
    });
});
