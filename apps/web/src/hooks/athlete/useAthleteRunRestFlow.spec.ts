import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAthleteRunRestFlow } from "./useAthleteRunRestFlow";

describe("useAthleteRunRestFlow (B6 wall clock)", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
        Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "visible",
        });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("descanso sigue el tiempo real tras salto largo en pestaña oculta", () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "OK",
                stepKey: "step-1",
                onConfirm,
                onRestComplete,
            })
        );

        act(() => {
            result.current.startRest();
        });
        expect(result.current.remainingSeconds).toBe(90);

        act(() => {
            vi.advanceTimersByTime(5_000);
        });
        expect(result.current.remainingSeconds).toBe(85);

        act(() => {
            vi.setSystemTime(new Date(Date.now() + 30_000));
            document.dispatchEvent(new Event("visibilitychange"));
        });

        expect(result.current.remainingSeconds).toBe(55);
    });

    it("al confirmar durante logging_rest continúa el resto sin reiniciar el total", async () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "Bloque completado",
                stepKey: "for-time",
                onConfirm,
                onRestComplete,
            })
        );

        act(() => {
            result.current.startRest();
        });
        expect(result.current.remainingSeconds).toBe(90);

        act(() => {
            vi.advanceTimersByTime(35_000);
        });
        expect(result.current.remainingSeconds).toBe(55);

        await act(async () => {
            await result.current.stickyPrimaryAction?.();
        });

        expect(onConfirm).toHaveBeenCalledTimes(1);
        // D-REST-02: tras guardar abre overlay sin reiniciar deadline.
        expect(result.current.phase).toBe("rest_overlay");
        expect(result.current.showRestOverlay).toBe(true);
        expect(result.current.showRestChip).toBe(false);
        expect(result.current.remainingSeconds).toBe(55);
        expect(onRestComplete).not.toHaveBeenCalled();
    });

    it("editRestFromOverlay vuelve a logging_rest sin reiniciar el countdown", async () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "Serie completada",
                stepKey: "step-1",
                onConfirm,
                onRestComplete,
            })
        );

        act(() => {
            result.current.startRest();
        });
        act(() => {
            vi.advanceTimersByTime(20_000);
        });

        await act(async () => {
            await result.current.stickyPrimaryAction?.();
        });
        expect(result.current.phase).toBe("rest_overlay");

        act(() => {
            result.current.editRestFromOverlay();
        });

        expect(result.current.phase).toBe("logging_rest");
        expect(result.current.showRestOverlay).toBe(false);
        expect(result.current.showLogger).toBe(true);
        expect(result.current.remainingSeconds).toBe(70);
    });

    it("un borrador en logging_rest repone el logger sin reiniciar el descanso", async () => {
        const { setAthleteRunDraftResume } = await import("./athleteRunDraftResume");
        setAthleteRunDraftResume({
            stepKey: "single-1",
            loggingRest: true,
            timedClose: false,
            emomFinishedEarly: false,
            emomIntervalIndex: 0,
            forTimeElapsedSeconds: null,
        });

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "Serie completada",
                stepKey: "single-1",
                onConfirm: vi.fn(async () => true),
                onRestComplete: vi.fn(),
                requireStartBeforeLog: true,
            })
        );

        await act(async () => {
            await Promise.resolve();
        });
        expect(result.current.phase).toBe("logging_rest");
        expect(result.current.showLogger).toBe(true);
        act(() => {
            setAthleteRunDraftResume(null);
        });
    });

    it("requireStartBeforeLog oculta logger en doing hasta Empezar descanso (D-REST-01)", () => {
        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "Serie completada",
                stepKey: "single-1",
                onConfirm: vi.fn(async () => true),
                onRestComplete: vi.fn(),
                requireStartBeforeLog: true,
            })
        );

        expect(result.current.phase).toBe("doing");
        expect(result.current.showLogger).toBe(false);
        expect(result.current.stickyPrimaryLabel).toBe("Empezar descanso");

        act(() => {
            result.current.startRest();
        });

        expect(result.current.showLogger).toBe(true);
    });

    it("skipRest durante logging_rest guarda y avanza sin overlay", async () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "OK",
                stepKey: "step-1",
                onConfirm,
                onRestComplete,
            })
        );

        act(() => {
            result.current.startRest();
        });
        act(() => {
            vi.advanceTimersByTime(10_000);
        });

        await act(async () => {
            await result.current.skipRest();
        });

        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(result.current.phase).toBe("doing");
        expect(result.current.remainingSeconds).toBe(0);
        expect(onRestComplete).toHaveBeenCalledTimes(1);
    });

    it("skipRest en logging_rest no avanza si el formulario no es válido", async () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "OK",
                stepKey: "step-1",
                onConfirm,
                onRestComplete,
                isConfirmValid: false,
            })
        );

        act(() => {
            result.current.startRest();
        });

        await act(async () => {
            await result.current.skipRest();
        });

        expect(onConfirm).not.toHaveBeenCalled();
        expect(onRestComplete).not.toHaveBeenCalled();
        expect(result.current.phase).toBe("logging_rest");
        expect(result.current.showLogger).toBe(true);
    });

    it("skipRest en overlay avanza sin volver a guardar", async () => {
        const onConfirm = vi.fn(async () => true);
        const onRestComplete = vi.fn();

        const { result } = renderHook(() =>
            useAthleteRunRestFlow({
                restAfterSeconds: 90,
                confirmLabel: "OK",
                stepKey: "step-1",
                onConfirm,
                onRestComplete,
            })
        );

        act(() => {
            result.current.startRest();
        });

        await act(async () => {
            await result.current.stickyPrimaryAction?.();
        });
        expect(result.current.phase).toBe("rest_overlay");
        expect(onConfirm).toHaveBeenCalledTimes(1);

        await act(async () => {
            await result.current.skipRest();
        });

        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(onRestComplete).toHaveBeenCalledTimes(1);
        expect(result.current.phase).toBe("doing");
        expect(result.current.showRestOverlay).toBe(false);
    });
});
