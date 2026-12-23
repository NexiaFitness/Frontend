/**
 * useClientDestination.test.ts — Quitar o dejar de entrenar no se confirma sin decir a quién van.
 * @author Frontend Team
 * @since 9.2.0
 */

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../useAppointmentHandover", () => ({
    useAppointmentHandover: () => ({ ready: true, decisions: [] }),
}));
vi.mock("../useAppointmentsAhead", () => ({ useAppointmentsAhead: () => ({ reading: false }) }));

import { useClientDestination } from "../useClientDestination";

const OPTIONS = [{ value: 34, label: "Leo Invitado" }];

describe("useClientDestination", () => {
    it("con clientes, espera a que se elija", () => {
        const { result } = renderHook(() => useClientDestination(39, [395], OPTIONS));
        expect(result.current.ready).toBe(false);
        act(() => result.current.chooseTrainer(34));
        expect(result.current.ready).toBe(true);
    });

    it("dejarlos sin entrenador también es elegir", () => {
        const { result } = renderHook(() => useClientDestination(39, [395], OPTIONS));
        act(() => result.current.chooseRelease(true));
        expect(result.current.ready).toBe(true);
    });

    it("sin clientes no hay nada que elegir", () => {
        const { result } = renderHook(() => useClientDestination(39, [], OPTIONS));
        expect(result.current.ready).toBe(true);
    });
});
