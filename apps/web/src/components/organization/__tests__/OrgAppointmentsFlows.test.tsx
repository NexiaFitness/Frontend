/**
 * OrgAppointmentsFlows.test.tsx — Citas al quitar a alguien del equipo, en la ficha y al reactivar.
 * Contexto: hooks y componentes reales; solo se sustituye la red.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReactivateConfirm } from "@/components/clients/ReactivateConfirm";
import { useClientDestination } from "@/hooks/organization/useClientDestination";
import { useOrgClientAppointments } from "@/hooks/organization/useOrgClientAppointments";
import { setMockAuthState } from "@/test-utils/mocks/reactReduxMocks";
import { render } from "@/test-utils/render";
import { OrgClientAppointments } from "../OrgClientAppointments";
import { OrgRemoveMemberModal } from "../OrgRemoveMemberModal";
import { appointment } from "./appointmentFixtures";

const net = vi.hoisted(() => ({
    rows: [] as unknown[],
    asked: vi.fn(),
    cancel: vi.fn(),
    reactivate: vi.fn(),
    success: vi.fn(),
}));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useGetFutureAppointmentsQuery: (arg: unknown, options: { skip: boolean }) => {
        if (!options.skip) net.asked(arg);
        return { currentData: options.skip ? undefined : net.rows, isError: false, isFetching: false, refetch: vi.fn() };
    },
    useLazyGetFutureAppointmentsQuery: () => [vi.fn()],
    useCancelAppointmentMutation: () => [net.cancel, { isLoading: false }],
    useReactivateClientMutation: () => [net.reactivate, { isLoading: false }],
}));

vi.mock("@/components/ui/feedback", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: net.success }),
}));

const OPTIONS = [{ value: 57, label: "Bruno Gil" }];
const NOBODY = new Map<number, string>();

function Removal({ onSend }: { onSend: (sent: unknown) => void }) {
    const destination = useClientDestination(49, [1, 2], OPTIONS);
    return (
        <OrgRemoveMemberModal
            open
            personName="Alba"
            destination={destination}
            gymNames={[]}
            options={OPTIONS}
            unavailable={NOBODY}
            loading={false}
            sending={false}
            error={null}
            onClose={vi.fn()}
            onSubmit={() => onSend(destination.read())}
        />
    );
}

function Card() {
    return <OrgClientAppointments appointments={useOrgClientAppointments(49, 1)} />;
}

describe("citas en las pantallas de empresa", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        setMockAuthState({ orgRole: null });
        net.rows = [appointment({ id: 7 }), appointment({ id: 8, kind: "event", session_type: null, title: "Revisión", place: null })];
        net.cancel.mockReturnValue({ unwrap: () => Promise.resolve({}) });
        net.reactivate.mockReturnValue({ unwrap: () => Promise.resolve({}) });
    });

    it("quitar pide a quién van y, sin entrenador, avisa de las citas que quedan", () => {
        const onSend = vi.fn();
        render(<Removal onSend={onSend} />);
        const remove = screen.getByRole("button", { name: "Quitar" });
        expect(remove).toBeDisabled();
        expect(screen.getByText("Elige quién se queda con sus clientes.")).toBeInTheDocument();
        fireEvent.click(remove);
        expect(onSend).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole("checkbox"));
        expect(screen.getByText("Tienen 2 citas por delante")).toBeInTheDocument();
        expect(screen.getByText(/pasan a quien les asignes\. Mientras tanto puedes cancelarlas/)).toBeInTheDocument();
        expect(remove).toBeEnabled();
        fireEvent.click(remove);
        expect(onSend).toHaveBeenLastCalledWith({ releaseClients: true, appointments: [] });
    });

    it("en la ficha se cancela una con una sola confirmación", async () => {
        render(<Card />);
        expect(screen.getByText("Entrenamiento · Gimnasio")).toBeInTheDocument();
        expect(screen.getByText("Revisión")).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole("button", { name: /^Cancelar cita/ })[1]);
        const dialog = screen.getByRole("dialog");
        expect(within(dialog).getByText("Mar 29 dic, 10:00 a 11:00. Lia Costa · Revisión.")).toBeInTheDocument();
        fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar cita" }));
        await waitFor(() => expect(net.success).toHaveBeenCalledWith("Cita cancelada."));
        expect(net.cancel).toHaveBeenCalledWith({ kind: "event", id: 8 });
    });

    it("si no se puede cancelar lo dice en el mismo modal", async () => {
        net.cancel.mockReturnValue({ unwrap: () => Promise.reject({ data: { detail: "Ya no llevas a este cliente." } }) });
        render(<Card />);
        fireEvent.click(screen.getAllByRole("button", { name: /^Cancelar cita/ })[0]);
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar cita" }));
        expect(await screen.findByText("Ya no llevas a este cliente.")).toBeInTheDocument();
        expect(net.success).not.toHaveBeenCalled();
    });

    it("sin citas lo dice", () => {
        net.rows = [];
        render(<Card />);
        expect(screen.getByText("No tiene citas por delante.")).toBeInTheDocument();
    });

    it("el entrenador que recupera a su cliente ve volver sus citas y no pide el equipo", async () => {
        const onClose = vi.fn();
        render(
            <ReactivateConfirm
                orgId={49}
                client={{ id: 1, name: "Lia Costa" }}
                previousTrainerId={56}
                personal={false}
                onClose={onClose}
            />,
        );
        expect(net.asked).toHaveBeenCalledWith(expect.objectContaining({ clientIds: [1], gymId: null, trainerId: null }));
        expect(screen.getByText("Vuelven a tu agenda (2)")).toBeInTheDocument();
        expect(screen.getByRole("dialog")).toHaveAccessibleName("Volver a dar de alta a Lia Costa");
        expect(screen.getByText("Vuelves a ser su entrenador.")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Volver a dar de alta" }));
        await waitFor(() => expect(onClose).toHaveBeenCalled());
        expect(net.reactivate).toHaveBeenCalledWith(expect.objectContaining({ clientId: 1, appointments: [] }));
        expect(net.success).toHaveBeenCalledWith("Lia Costa vuelve a estar de alta.");
    });

    it.each([
        [true, "Vuelves a ser su entrenador."],
        [false, "Vuelve con su entrenador."],
    ])("al dueño de un espacio personal (%s) se le habla de su propio cliente", (personal, text) => {
        setMockAuthState({ orgRole: "org_owner" });
        render(
            <ReactivateConfirm
                orgId={49}
                client={{ id: 1, name: "Lia Costa" }}
                previousTrainerId={56}
                personal={personal}
                onClose={vi.fn()}
            />,
        );
        expect(screen.getByText(text)).toBeInTheDocument();
    });
});
