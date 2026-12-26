/**
 * useCurrentTime.test.ts — El reloj cambia con el minuto, se pone en hora al volver y se para al desmontar.
 */

import { act, renderHook } from "@testing-library/react";
import { useCurrentTime } from "@nexia/shared";

describe("useCurrentTime", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 11, 26, 11, 20, 45));
    });
    afterEach(() => vi.useRealTimers());

    it("se renueva al cambiar de minuto, no a los 60 segundos de abrir", () => {
        const { result, unmount } = renderHook(() => useCurrentTime());
        expect(result.current.getMinutes()).toBe(20);

        act(() => void vi.advanceTimersByTime(15_000));
        expect(result.current.getMinutes()).toBe(21);
        act(() => void vi.advanceTimersByTime(60_000));
        expect(result.current.getMinutes()).toBe(22);

        unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it("al volver a la pestaña se pone en hora", () => {
        const { result, unmount } = renderHook(() => useCurrentTime());
        expect(result.current.getMinutes()).toBe(20);

        vi.setSystemTime(new Date(2026, 11, 26, 11, 25, 10));
        Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
        act(() => {
            document.dispatchEvent(new Event("visibilitychange"));
        });
        expect(result.current.getMinutes()).toBe(25);

        unmount();
    });
});
