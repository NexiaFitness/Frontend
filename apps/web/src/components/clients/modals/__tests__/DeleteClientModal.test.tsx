/**
 * DeleteClientModal.test.tsx — Test suite para modal de eliminación de cliente.
 *
 * Se valida:
 * - Render condicional (isOpen).
 * - Muestra título y descripción con nombre del cliente.
 * - Botón "Cancelar" ejecuta onClose.
 * - Botón "Desvincular cliente" dispara mutación y onDeleteSuccess.
 * - Mensaje de advertencia consistente con TYPOGRAPHY.errorText.
 *
 * Usa MSW para interceptar requests de eliminación de clientes.
 *
 * @since v4.3.9
 */

import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { DeleteClientModal } from "../DeleteClientModal";
import { createMockClient } from "@/test-utils/fixtures/clients";
// Mock inline para este test específico
const mockUnlinkClient = vi.fn(() => ({
    unwrap: () => Promise.resolve({ message: "Client unlinked successfully" })
}));

const mockTrainerProfile = { id: 1 };

vi.mock("@nexia/shared/api/trainerApi", () => ({
    useUnlinkClientMutation: () => [
        mockUnlinkClient,
        { isLoading: false },
    ],
    useGetCurrentTrainerProfileQuery: () => ({
        data: mockTrainerProfile,
    }),
}));

const mockClient = createMockClient();

describe("DeleteClientModal", () => {

    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        client: mockClient,
        onDeleteSuccess: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
        mockUnlinkClient.mockClear();
    });

    it("no renderiza nada si isOpen=false", () => {
        render(<DeleteClientModal {...defaultProps} isOpen={false} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renderiza título y descripción", () => {
        render(<DeleteClientModal {...defaultProps} />);
        expect(
            screen.getByRole("heading", { name: `Desvincular a ${mockClient.nombre} ${mockClient.apellidos}` })
        ).toBeInTheDocument();
        expect(
            screen.getByText(/El cliente sigue en la empresa\. Dejas de ser su responsable/)
        ).toBeInTheDocument();
        expect(
            screen.getByText(/No es dar de baja/)
        ).toBeInTheDocument();
        expect(
            screen.getAllByText(new RegExp(`${mockClient.nombre} ${mockClient.apellidos}`))
        ).toHaveLength(1);
    });

    it("muestra la descripción del modal con el nombre del cliente", () => {
        render(<DeleteClientModal {...defaultProps} />);
        expect(
            screen.getByText(/reasignarte el cliente/)
        ).toBeInTheDocument();
        expect(
            screen.getAllByText(new RegExp(`${mockClient.nombre} ${mockClient.apellidos}`))
        ).toHaveLength(1);
    });

    it("ejecuta onClose al pulsar 'Cancelar'", async () => {
        const user = userEvent.setup();
        render(<DeleteClientModal {...defaultProps} />);
        await user.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it("ejecuta onDeleteSuccess tras confirmar eliminación", async () => {
        const user = userEvent.setup();
        render(<DeleteClientModal {...defaultProps} />);
        await user.click(screen.getByRole("button", { name: "Desvincular" }));
        expect(mockUnlinkClient).toHaveBeenCalledTimes(1);
        expect(defaultProps.onDeleteSuccess).toHaveBeenCalledTimes(1);
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it("explica que el cliente sigue en la empresa", () => {
        render(<DeleteClientModal {...defaultProps} />);
        expect(
            screen.getByText(/El cliente sigue en la empresa\. Dejas de ser su responsable/)
        ).toBeInTheDocument();
        expect(screen.getByText(/reasignarte el cliente/)).toBeInTheDocument();
        expect(screen.queryByText("Esta acción es irreversible.")).not.toBeInTheDocument();
    });
});
