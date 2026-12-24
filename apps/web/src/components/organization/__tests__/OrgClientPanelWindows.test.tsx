/**
 * OrgClientPanelWindows.test.tsx — Una ventana abierta desde el panel no se apila sobre él.
 * Contexto: la página de clientes con sus hooks; solo se sustituye la red.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupervisionRosterRow } from "@nexia/shared";
import OrgClientsPage from "@/pages/dashboard/org/OrgClientsPage";
import { render } from "@/test-utils/render";
import { orgCenterClientsPath, orgClientPanelPath, orgCompanyClientsPath } from "../orgPortalPaths";

const net = vi.hoisted(() => ({
    rows: [] as unknown[],
    reassign: vi.fn(),
    transfer: vi.fn(),
}));

vi.mock("react-router-dom", () => vi.importActual<typeof import("react-router-dom")>("react-router-dom"));

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useGetOrgSupervisionRosterQuery: () => ({
        data: { rows: net.rows, unreadable: 0 },
        isSuccess: true,
        isError: false,
    }),
    useGetOrgSupervisionQueueQuery: () => ({ data: [], isSuccess: true, isError: false }),
    useGetOrgSupervisionTrainersQuery: () => ({
        data: [
            { trainer_id: 4, nombre: "Leo", apellidos: "Gil", gym_ids: [], access_all_gyms: true },
            { trainer_id: 5, nombre: "Eva", apellidos: "Mas", gym_ids: [], access_all_gyms: true },
        ],
        isSuccess: true,
        isError: false,
    }),
    useGetFutureAppointmentsQuery: () => ({ currentData: [], isError: false, isFetching: false, refetch: vi.fn() }),
    useReassignOrgClientMutation: () => [net.reassign, { isLoading: false, isError: false, reset: vi.fn() }],
    useTransferClientsMutation: () => [net.transfer, { isLoading: false }],
}));

vi.mock("@nexia/shared/api/relationshipApi", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useGetClientServiceQuery: () => ({ data: undefined, isFetching: true, isError: false, refetch: vi.fn() }),
}));

vi.mock("@/hooks/organization/useOrgCompany", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    useOrgCompany: () => ({
        activeOrgId: 49,
        orgRole: "org_owner",
        org: { id: 49, name: "Empresa", is_personal: false, sole_active_gym_id: null },
        orgsQuery: { data: [] },
        gymsQuery: {
            data: [
                { id: 58, name: "Centro Norte", is_default: true },
                { id: 59, name: "Centro Sur", is_default: false },
            ],
            isSuccess: true,
            isError: false,
        },
        showSite: true,
    }),
}));

const LIA: SupervisionRosterRow = {
    client_id: 1,
    nombre: "Lia",
    apellidos: "Costa",
    is_active: true,
    service_status: "active",
    trainer_id: 4,
    trainer_nombre: "Leo",
    trainer_apellidos: "Gil",
    home_gym_id: 59,
    home_gym_name: "Centro Sur",
    last_completed_on: null,
    next_session_on: null,
    adherence_status: "insufficient",
    adherence_ratio: null,
    adherence_completed: 0,
    adherence_due: 0,
    satisfaction_rating: null,
    satisfaction_on: null,
};

const PANEL = "Lia Costa";
const button = (name: string) => screen.getByRole("button", { name });
const open = (changes: Partial<SupervisionRosterRow> = {}, path = orgCompanyClientsPath()) => {
    net.rows = [{ ...LIA, ...changes }];
    return render(<OrgClientsPage />, { initialEntries: [`${path}?cliente=1`] });
};
/** La única capa abierta; si hubiera dos, falla. */
const onlyLayer = () => screen.getByRole("dialog");

describe("ventanas abiertas desde el panel", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.reassign.mockReturnValue({ unwrap: () => Promise.resolve({ detail: "ok" }) });
        net.transfer.mockReturnValue({ unwrap: () => Promise.resolve({ moved: 1, trainer_changed: 0 }) });
    });

    it.each([
        ["Reasignar", "Reasignar a Lia Costa", "Cancelar", {}],
        ["Cambiar de centro", "Cambiar de centro a Lia Costa", "Cancelar", {}],
        ["Volver a dar de alta", "Volver a dar de alta a Lia Costa", null, { service_status: "left" as const }],
    ])("«%s» sustituye al panel y, al cerrar, el panel vuelve", (action, title, cancel, changes) => {
        open(changes);
        fireEvent.click(within(onlyLayer()).getByRole("button", { name: action }));
        expect(onlyLayer()).toHaveAccessibleName(title);

        if (cancel == null) fireEvent.keyDown(document, { key: "Escape" });
        else fireEvent.click(button(cancel));
        expect(onlyLayer()).toHaveAccessibleName(PANEL);
        expect(within(onlyLayer()).getByRole("button", { name: action })).toHaveFocus();
    });

    it("al cerrar también el panel, el foco vuelve a la fila", () => {
        net.rows = [LIA];
        render(<OrgClientsPage />, { initialEntries: [orgCompanyClientsPath()] });
        const [row] = screen.getAllByRole("link", { name: "Lia Costa" });
        row.focus();
        fireEvent.click(row);
        fireEvent.click(button("Reasignar"));
        fireEvent.keyDown(document, { key: "Escape" });
        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(row).toHaveFocus();
    });

    it("al reasignar, el panel vuelve con el entrenador nuevo", async () => {
        const view = open();
        fireEvent.click(button("Reasignar"));
        fireEvent.click(screen.getByRole("radio", { name: /Eva Mas/ }));
        net.rows = [{ ...LIA, trainer_id: 5, trainer_nombre: "Eva", trainer_apellidos: "Mas" }];
        fireEvent.click(within(onlyLayer()).getByRole("button", { name: "Reasignar" }));
        await waitFor(() => expect(onlyLayer()).toHaveAccessibleName(PANEL));
        expect(net.reassign).toHaveBeenCalledWith(expect.objectContaining({ clientId: 1, trainerId: 5 }));
        view.rerender(<OrgClientsPage />);
        expect(within(onlyLayer()).getByText("Eva Mas")).toBeInTheDocument();
    });

    it("si sale del centro que se mira, el panel se cierra sin esperar a la lista nueva", async () => {
        open({}, orgCenterClientsPath(59));
        fireEvent.click(within(onlyLayer()).getByRole("button", { name: "Cambiar de centro" }));
        fireEvent.click(within(onlyLayer()).getByRole("button", { name: "Cambiar de centro" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(net.transfer).toHaveBeenCalled();
    });

    it("si deja la lista con el panel abierto, se cierra sin decir que no lo encuentra", async () => {
        const view = open({}, orgCenterClientsPath(59));
        net.rows = [];
        view.rerender(<OrgClientsPage />);
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("un enlace a alguien que no está en la lista sí lo dice", () => {
        net.rows = [];
        render(<OrgClientsPage />, { initialEntries: [orgClientPanelPath(null, 1)] });
        expect(onlyLayer()).toHaveAccessibleName(/no está en los centros que ves/);
    });
});
