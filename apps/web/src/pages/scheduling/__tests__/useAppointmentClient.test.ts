/**
 * useAppointmentClient.test.ts — El cliente del enlace sale aunque no esté en la primera página.
 * @author Frontend Team
 * @since 9.2.0
 */

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { list, byId } = vi.hoisted(() => ({ list: vi.fn(), byId: vi.fn() }));
vi.mock("@nexia/shared/api/clientsApi", () => ({ useGetTrainerClientsQuery: list, useGetClientQuery: byId }));

import { useAppointmentClient } from "@nexia/shared/hooks/scheduling/useAppointmentClient";

const person = (id: number, nombre: string, mail = `${id}@example.com`) => ({ id, nombre, apellidos: "Costa", mail });
const FIRST_PAGE = [person(1, "Ana"), person(2, "Eva")];
const ZOE = person(90, "Zoe");

/** Responde como el servidor: la primera página, o quien coincide con la búsqueda. */
const serverWith = (matches: ReturnType<typeof person>[]) =>
    list.mockImplementation(({ filters }: { filters: { search?: string } }, { skip }: { skip: boolean }) => ({
        data: skip ? undefined : { items: filters.search ? matches : FIRST_PAGE, has_more: !filters.search },
        isFetching: false,
        isError: false,
    }));

describe("useAppointmentClient", () => {
    beforeEach(() => {
        list.mockReset();
        byId.mockReset().mockImplementation((_id: number, { skip }: { skip: boolean }) => ({ data: skip ? undefined : ZOE }));
    });

    it("el cliente del enlace se encuentra aunque no esté entre los primeros", () => {
        serverWith([ZOE]);
        const { result } = renderHook(() => useAppointmentClient(34, 90));
        expect(result.current.client?.id).toBe(90);
        expect(result.current.linkNotice).toBeNull();
        expect(result.current.hasMore).toBe(true);
    });

    it("si no lo lleva, lo dice y no lo pone", () => {
        serverWith([]);
        const { result } = renderHook(() => useAppointmentClient(34, 90));
        expect(result.current.client).toBeNull();
        expect(result.current.linkNotice).toBe("No llevas a este cliente. Elige otro.");
    });

    it("si no puede verlo tampoco, y un fallo de red no se confunde con eso", () => {
        serverWith([]);
        byId.mockReturnValue({ error: { status: 404 }, isError: true });
        const { result, rerender } = renderHook(() => useAppointmentClient(34, 90));
        expect(result.current.linkNotice).toMatch(/^No llevas a este cliente/);
        byId.mockReturnValue({ error: { status: 500 }, isError: true });
        rerender();
        expect(result.current.linkNotice).toMatch(/^No se ha podido leer/);
    });

    it("la búsqueda la hace el servidor, y elegir quita el aviso del enlace", async () => {
        serverWith([ZOE]);
        byId.mockReturnValue({ error: { status: 404 }, isError: true });
        const { result } = renderHook(() => useAppointmentClient(34, 8));
        act(() => result.current.onSearch("zo"));
        expect(result.current.isSearching).toBe(true);
        await waitFor(() => expect(result.current.isSearching).toBe(false));
        expect(result.current.options).toEqual([{ value: 90, label: "Zoe Costa" }]);
        act(() => result.current.choose(90));
        expect(result.current.client?.id).toBe(90);
        expect(result.current.linkNotice).toBeNull();
    });

    it("dos clientes con el mismo nombre se distinguen por el correo", () => {
        list.mockReturnValue({ data: { items: [person(1, "Ana"), person(3, "Ana")], has_more: false }, isFetching: false });
        const { result } = renderHook(() => useAppointmentClient(34, null));
        expect(result.current.options.map((option) => option.label)).toEqual([
            "Ana Costa · 1@example.com",
            "Ana Costa · 3@example.com",
        ]);
    });
});
