/**
 * useMinuteClock.test.ts — El reloj cambia con el minuto y se para al desmontar.
 */

import { act, renderHook } from "@testing-library/react";
import { useMinuteClock } from "../useMinuteClock";

describe("useMinuteClock", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 11, 26, 11, 20, 45));
    });
    afterEach(() => vi.useRealTimers());

    it("se renueva al cambiar de minuto, no a los 60 segundos de abrir", () => {
        const { result, unmount } = renderHook(() => useMinuteClock());
        expect(result.current.getMinutes()).toBe(20);

        act(() => void vi.advanceTimersByTime(15_000));
        expect(result.current.getMinutes()).toBe(21);
        act(() => void vi.advanceTimersByTime(60_000));
        expect(result.current.getMinutes()).toBe(22);

        unmount();
        expect(vi.getTimerCount()).toBe(0);
    });
});
