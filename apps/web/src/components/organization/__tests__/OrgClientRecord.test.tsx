/**
 * OrgClientRecord.test.tsx — Ficha de cliente de la empresa: entrenador, servicio y secciones.
 * Contexto: la página real con sus hooks; solo se sustituye la red.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { OrgClientHistory } from "@nexia/shared";
import OrgClientHistoryPage from "@/pages/dashboard/org/OrgClientHistoryPage";
import { render } from "@/test-utils/render";
import { appointment } from "./appointmentFixtures";

const HISTORY: OrgClientHistory = {
    client_id: 395,
    nombre: "Lia",
    apellidos: "Costa",
    is_active: true,
    service_status: "active",
    trainer_id: 4,
    trainer_nombre: "Leo",
    trainer_apellidos: "Invitado",
    home_gym_id: 2,
    home_gym_name: "Sala norte",
    last_completed_on: null,
    next_session_on: null,
    adherence_status: "insufficient",
    adherence_ratio: null,
    adherence_completed: 0,
    adherence_due: 0,
    satisfaction_rating: null,
    satisfaction_on: null,
    inactive_14d: false,
    reason: null,
    with_company_since: "2026-12-01",
    first_session_on: null,
    events: [],
    compliance_weeks: [],
    ratings: [],
    upcoming_sessions: [],
};

const net = vi.hoisted(() => ({
    history: null as unknown,
    rows: [] as unknown[],
    failed: false,
    release: vi.fn(),
    pause: vi.fn(),
    success: vi.fn(),
}));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useGetFutureAppointmentsQuery: () => ({
        currentData: net.failed ? undefined : net.rows,
        isError: net.failed,
        isFetching: false,
        refetch: vi.fn(),
    }),
    useReleaseOrgClientMutation: () => [net.release, { isLoading: false, error: undefined, reset: vi.fn() }],
    usePauseClientMutation: () => [net.pause, { isLoading: false }],
}));

vi.mock("@/hooks/organization/useOrgClientHistory", () => ({
    useOrgClientHistory: () => ({
        history: net.history,
        status: "ready",
        clientId: 395,
        validId: true,
        activeOrgId: 14,
        backHref: "/dashboard/org/clients",
        showSite: true,
        onRetry: vi.fn(),
    }),
}));

vi.mock("@/hooks/organization/useOrgTrainerSeats", () => ({
    useOrgTrainerSeats: () => ({ activeOrgId: 14, seats: [], soleGymId: 2, isError: false }),
}));

vi.mock("@/components/ui/feedback", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: net.success }),
}));

const show = (changes: Partial<OrgClientHistory> = {}) => {
    net.history = { ...HISTORY, ...changes };
    return render(<OrgClientHistoryPage />);
};
const NOBODY = { trainer_id: null, trainer_nombre: null, trainer_apellidos: null };
const button = (name: string) => screen.getByRole("button", { name });

describe("ficha de cliente de la empresa", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.rows = [];
        net.failed = false;
        net.release.mockReturnValue({ unwrap: () => Promise.resolve({ detail: "ok" }) });
        net.pause.mockReturnValue({ unwrap: () => Promise.resolve({}) });
    });

    it("con entrenador ofrece reasignar y dejar sin entrenador", () => {
        show();
        const card = screen.getByRole("region", { name: "Entrenador" });
        expect(within(card).getByText("Leo Invitado")).toBeInTheDocument();
        expect(within(card).getByRole("button", { name: "Reasignar" })).toBeEnabled();
        expect(within(card).getByRole("button", { name: "Dejar sin entrenador" })).toBeEnabled();
    });

    it("dejar sin entrenador avisa de las citas y solo se envía al confirmar", async () => {
        net.rows = [appointment({ id: 7 }), appointment({ id: 8 })];
        show();
        fireEvent.click(button("Dejar sin entrenador"));
        const dialog = await screen.findByRole("dialog");
        expect(within(dialog).getByText(/2 citas/)).toBeInTheDocument();
        expect(net.release).not.toHaveBeenCalled();
        fireEvent.click(within(dialog).getByRole("button", { name: "Dejar sin entrenador" }));
        await waitFor(() => expect(net.release).toHaveBeenCalledWith({ orgId: 14, clientId: 395 }));
        expect(net.success).toHaveBeenCalledWith("Lia Costa se queda sin entrenador.");
    });

    it("sin entrenador dice qué pasa con sus citas y solo ofrece asignar", () => {
        net.rows = [appointment({ id: 7 })];
        show(NOBODY);
        expect(screen.getByText("Su cita pasará a quien le asignes.")).toBeInTheDocument();
        expect(button("Asignar")).toBeEnabled();
        expect(screen.queryByRole("button", { name: "Dejar sin entrenador" })).not.toBeInTheDocument();
    });

    it("si no se puede pausar, el motivo se queda a la vista", async () => {
        net.pause.mockReturnValue({
            unwrap: () => Promise.reject({ status: 409, data: { detail: "Este cliente ya está en pausa." } }),
        });
        show();
        fireEvent.click(button("Pausar"));
        fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Pausar" }));
        await waitFor(() => expect(button("Pausar")).toBeEnabled());
        expect(screen.getByRole("alert")).toHaveTextContent("Este cliente ya está en pausa.");
    });

    it("de baja solo se puede volver a dar de alta", () => {
        show({ service_status: "left" });
        expect(button("Volver a dar de alta")).toBeEnabled();
        for (const name of ["Pausar", "Dar de baja", "Reasignar", "Dejar sin entrenador"]) {
            expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
        }
    });

    it("el motivo de la cabecera es el que da la lista", () => {
        show({ reason: { code: "NO_UPCOMING_SESSIONS", severity: "urgent" } });
        expect(screen.getByText("Sin sesiones por delante")).toBeInTheDocument();
    });

    it("lo vacío ocupa una línea y no se despliega", () => {
        show();
        expect(screen.getByText("No tiene citas por delante.")).toBeInTheDocument();
        expect(screen.getByText("Sin valoraciones.")).toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "Valoraciones" })).not.toBeInTheDocument();
    });

    it("unas citas que no se pudieron leer no pasan por vacías", () => {
        net.failed = true;
        show();
        expect(screen.queryByText("No tiene citas por delante.")).not.toBeInTheDocument();
        expect(screen.getByRole("region", { name: "Citas" })).toBeInTheDocument();
    });
});
