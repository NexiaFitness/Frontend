/**
 * useOrgGymArchive.test.tsx — Con clientes no se archiva; tras moverlos, se confirma.
 * Contexto: los clientes se leen solo al pedir moverlos y las bajas no cuentan.
 * @author Frontend Team
 * @since 9.1.0
 */

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useOrgGymArchive } from "../useOrgGymArchive";

const net = vi.hoisted(() => {
    const person = { apellidos: "Sur", home_gym_id: 59, trainer_id: null, is_active: true };
    return {
        archive: vi.fn(),
        read: vi.fn(),
        roster: {
            rows: [
                { ...person, client_id: 1, nombre: "Unai", service_status: "active" },
                { ...person, client_id: 2, nombre: "Vera", service_status: "left" },
            ],
            unreadable: 0,
        },
    };
});

vi.mock("@nexia/shared", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@nexia/shared")>()),
    useArchiveOrgGymMutation: () => [net.archive, { isLoading: false, isError: false, reset: () => undefined }],
    useGetOrgSupervisionRosterQuery: (arg: unknown, options: { skip: boolean }) => {
        if (options.skip) return { currentData: undefined, isFetching: false, isError: false };
        net.read(arg);
        return { currentData: net.roster, isFetching: false, isError: false };
    },
}));

vi.mock("../useOrgCompany", () => ({ useOrgCompany: () => ({ activeOrgId: 49 }) }));

const sur = { id: 59, name: "Centro Sur", address: null, client_count: 1, is_default: false };

describe("useOrgGymArchive", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        net.archive.mockReturnValue({ unwrap: () => Promise.resolve(undefined) });
    });

    it("pide mover antes a los clientes y luego deja confirmar", async () => {
        const { result } = renderHook(() => useOrgGymArchive());
        act(() => result.current.openArchive(sur));
        await act(() => result.current.confirm());
        expect(net.archive).not.toHaveBeenCalled();
        expect(net.read).not.toHaveBeenCalled();

        act(() => result.current.moveClients());
        expect(net.read).toHaveBeenCalledWith({ orgId: 49, gymId: 59 });
        expect(result.current.people?.map((row) => row.name)).toEqual(["Unai Sur"]);

        act(() => result.current.moved());
        expect(result.current.people).toBeNull();
        expect(result.current.target?.client_count).toBe(0);
        await act(() => result.current.confirm());
        expect(net.archive).toHaveBeenCalledWith({ orgId: 49, gymId: 59 });
        expect(result.current.open).toBe(false);
    });

    it("cancelar el cambio vuelve al aviso sin tocar nada", () => {
        const { result } = renderHook(() => useOrgGymArchive());
        act(() => result.current.openArchive(sur));
        act(() => result.current.moveClients());
        act(() => result.current.cancelMove());
        expect(result.current.people).toBeNull();
        expect(result.current.target?.client_count).toBe(1);
        expect(result.current.open).toBe(true);
    });
});
