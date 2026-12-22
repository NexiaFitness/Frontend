/**
 * OrgClientTransferModal.test.tsx — Cambiar de centro: quién necesita entrenador y qué se envía.
 * Contexto: hooks y reglas reales; solo se sustituye la red.
 * @author Frontend Team
 * @since 9.1.0
 */

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupervisionTrainer, TransferPerson } from "@nexia/shared";
import { render } from "@/test-utils/render";
import { OrgClientTransferModal } from "../OrgClientTransferModal";

const net = vi.hoisted(() => ({
    transfer: vi.fn(),
    reactivate: vi.fn(),
    success: vi.fn(),
    appointments: { currentData: [] as { client_id: number; count: number }[] | undefined, isError: false },
    asked: vi.fn(),
    trainers: [] as unknown[],
    gyms: [] as unknown[],
}));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useTransferClientsMutation: () => [net.transfer, { isLoading: false }],
    useReactivateClientMutation: () => [net.reactivate, { isLoading: false }],
    useGetOrgSupervisionTrainersQuery: () => ({ data: net.trainers, isSuccess: true, isError: false }),
    useGetFutureAppointmentsQuery: (arg: { clientIds: number[] }, options: { skip: boolean }) => {
        if (options.skip) return { currentData: undefined, isError: false };
        net.asked(arg.clientIds);
        return net.appointments;
    },
}));

vi.mock("@/hooks/organization/useOrgCompany", () => ({
    useOrgCompany: () => ({
        activeOrgId: 49,
        org: { id: 49, is_personal: false, sole_active_gym_id: null },
        gymsQuery: { data: net.gyms },
    }),
}));

vi.mock("@/components/ui/feedback", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess: net.success }),
}));

function trainer(id: number, nombre: string, gymIds: number[]): Partial<SupervisionTrainer> {
    return { trainer_id: id, nombre, apellidos: "", gym_ids: gymIds, access_all_gyms: false };
}

const adria: TransferPerson = { clientId: 1, name: "Adria Sur", gymId: 59, trainerId: 58, trainerName: "Diego Sur" };
const unai: TransferPerson = { clientId: 2, name: "Unai Sur", gymId: 59, trainerId: null, trainerName: null };

function pick(label: string, value: string) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function save(name = "Cambiar de centro") {
    return screen.getByRole("button", { name });
}

describe("OrgClientTransferModal", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.transfer.mockReturnValue({ unwrap: () => Promise.resolve({ moved: 2, trainer_changed: 1 }) });
        net.reactivate.mockReturnValue({ unwrap: () => Promise.resolve({ event_id: 1, service_status: "active" }) });
        net.appointments = { currentData: [], isError: false };
        net.trainers = [trainer(56, "Alba", [58]), trainer(57, "Bruno", [58]), trainer(58, "Diego", [59])];
        net.gyms = [
            { id: 58, name: "Centro Norte", is_default: true },
            { id: 59, name: "Centro Sur", is_default: false },
            { id: 60, name: "Centro Este", is_default: false },
        ];
    });

    it("no guarda hasta elegir entrenador para quien pierde el suyo", async () => {
        const onDone = vi.fn();
        render(<OrgClientTransferModal people={[adria, unai]} onClose={vi.fn()} onDone={onDone} />);
        expect(screen.getByText("2 clientes de Centro Sur")).toBeInTheDocument();
        expect(screen.queryByRole("option", { name: "Centro Sur" })).not.toBeInTheDocument();

        pick("Nuevo centro", "58");
        expect(screen.getByText("Necesitan otro entrenador (1)")).toBeInTheDocument();
        expect(screen.getByText("Adria Sur. Diego Sur no trabaja en Centro Norte.")).toBeInTheDocument();
        expect(screen.getByText("Unai Sur, sin entrenador.")).toBeInTheDocument();
        expect(save()).toBeDisabled();

        pick("Nuevo entrenador", "56");
        fireEvent.click(save());
        await waitFor(() => expect(onDone).toHaveBeenCalled());
        expect(net.transfer).toHaveBeenCalledWith(
            expect.objectContaining({ orgId: 49, clientIds: [1, 2], gymId: 58, trainerId: 56 }),
        );
        expect(net.success).toHaveBeenCalledWith("2 clientes ahora en Centro Norte.");
    });

    it("avisa de las citas solo de quien cambia de entrenador", () => {
        net.appointments = { currentData: [{ client_id: 1, count: 3 }], isError: false };
        render(<OrgClientTransferModal people={[adria, unai]} onClose={vi.fn()} />);
        pick("Nuevo centro", "58");
        expect(net.asked).toHaveBeenLastCalledWith([1]);
        expect(
            screen.getByText("Hay 3 citas de agenda con su entrenador anterior. No pasan al nuevo."),
        ).toBeInTheDocument();
    });

    it("sin citas no hay aviso, y si no se pudo leer se dice", () => {
        const view = render(<OrgClientTransferModal people={[adria]} onClose={vi.fn()} />);
        pick("Nuevo centro", "58");
        expect(screen.queryByText(/citas de agenda/)).not.toBeInTheDocument();
        view.unmount();
        net.appointments = { currentData: undefined, isError: true };
        render(<OrgClientTransferModal people={[adria]} onClose={vi.fn()} />);
        pick("Nuevo centro", "58");
        expect(screen.getByText(/No se pudo comprobar si hay citas/)).toBeInTheDocument();
    });

    it("quien conserva a su entrenador no pide otro", async () => {
        net.trainers = [trainer(58, "Diego", [58, 59])];
        render(<OrgClientTransferModal people={[adria]} onClose={vi.fn()} />);
        pick("Nuevo centro", "58");
        expect(screen.getByText("Sigue con Diego Sur.")).toBeInTheDocument();
        expect(screen.queryByLabelText("Nuevo entrenador")).not.toBeInTheDocument();
        fireEvent.click(save());
        await waitFor(() =>
            expect(net.transfer).toHaveBeenCalledWith(expect.objectContaining({ clientIds: [1], trainerId: null })),
        );
    });

    it("si nadie trabaja allí lo dice, no deja guardar y no habla de citas", () => {
        net.appointments = { currentData: [{ client_id: 1, count: 2 }], isError: false };
        render(<OrgClientTransferModal people={[adria]} onClose={vi.fn()} />);
        pick("Nuevo centro", "60");
        expect(screen.getByText(/Ningún entrenador trabaja en Centro Este/)).toBeInTheDocument();
        expect(screen.queryByText(/citas de agenda/)).not.toBeInTheDocument();
        expect(save()).toBeDisabled();
    });

    it("pinta el texto del servidor y no se cierra", async () => {
        const onClose = vi.fn();
        net.transfer.mockReturnValue({
            unwrap: () => Promise.reject({ status: 403, data: { detail: "No puedes llevar a un cliente ahí." } }),
        });
        render(<OrgClientTransferModal people={[unai]} onClose={onClose} />);
        pick("Nuevo centro", "58");
        fireEvent.click(save());
        expect(await screen.findByText("No puedes llevar a un cliente ahí.")).toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
    });

    it("al volver de una baja con el centro cerrado propone el de por defecto y pide confirmar", async () => {
        const onClose = vi.fn();
        render(
            <OrgClientTransferModal
                kind="reactivate"
                people={[{ clientId: 7, name: "Ana Costa", gymId: 99, trainerId: 58, trainerName: null }]}
                onClose={onClose}
            />,
        );
        expect(screen.getByLabelText("Nuevo centro")).toHaveValue("58");
        expect(net.reactivate).not.toHaveBeenCalled();
        expect(save("Volver a dar de alta")).toBeDisabled();
        pick("Nuevo entrenador", "57");
        fireEvent.click(save("Volver a dar de alta"));
        await waitFor(() => expect(onClose).toHaveBeenCalled());
        expect(net.reactivate).toHaveBeenCalledWith(
            expect.objectContaining({ orgId: 49, clientId: 7, gymId: 58, trainerId: 57 }),
        );
    });

    it("si el de por defecto queda fuera de su alcance, el centro sale sin elegir", () => {
        net.gyms = [
            { id: 59, name: "Centro Sur", is_default: false },
            { id: 60, name: "Centro Este", is_default: false },
        ];
        render(
            <OrgClientTransferModal
                kind="reactivate"
                people={[{ clientId: 7, name: "Ana Costa", gymId: 99, trainerId: null, trainerName: null }]}
                onClose={vi.fn()}
            />,
        );
        expect(screen.getByLabelText("Nuevo centro")).toHaveValue("");
        expect(save("Volver a dar de alta")).toBeDisabled();
    });
});
