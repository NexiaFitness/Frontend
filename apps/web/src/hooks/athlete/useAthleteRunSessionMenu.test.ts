/**
 * useAthleteRunSessionMenu.test.ts — Salir del guiado y terminar sin dejar el run en el historial.
 * Contexto: Volver en la vista previa no debe reabrir el entreno; terminar sustituye /run por feedback.
 */

import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAthleteRunSessionMenu } from "./useAthleteRunSessionMenu";

const navigate = vi.fn();

vi.mock("react-router-dom", () => ({
    useNavigate: () => navigate,
    useLocation: () => ({ state: null }),
}));

vi.mock("@/hooks/athlete/useAthleteRunForceFinish", () => ({
    useAthleteRunForceFinish: () => ({
        forceFinishSession: vi.fn().mockResolvedValue(true),
        isFinishing: false,
    }),
}));

describe("useAthleteRunSessionMenu navigation", () => {
    beforeEach(() => {
        navigate.mockClear();
    });

    it("al salir con historial vuelve a la pantalla anterior", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 2 });
        const { result } = renderHook(() =>
            useAthleteRunSessionMenu({
                sessionId: 42,
                isOnline: true,
                syncPendingCount: 0,
                progressPendingStepCount: 0,
                finishSession: vi.fn(),
            }),
        );

        act(() => {
            result.current.exitToSessionPreview();
        });

        expect(navigate).toHaveBeenCalledWith(-1);
    });

    it("al salir sin historial abre la vista previa", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 0 });
        const { result } = renderHook(() =>
            useAthleteRunSessionMenu({
                sessionId: 42,
                isOnline: true,
                syncPendingCount: 0,
                progressPendingStepCount: 0,
                finishSession: vi.fn(),
            }),
        );

        act(() => {
            result.current.exitToSessionPreview();
        });

        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions/42", { replace: true });
    });

    it("al terminar sustituye el run por el feedback", async () => {
        const { result } = renderHook(() =>
            useAthleteRunSessionMenu({
                sessionId: 42,
                isOnline: true,
                syncPendingCount: 0,
                progressPendingStepCount: 0,
                finishSession: vi.fn(),
            }),
        );

        await act(async () => {
            await result.current.confirmTerminateSession();
        });

        expect(navigate).toHaveBeenCalledWith(
            "/dashboard/sessions/42/feedback?from=finish",
            { replace: true },
        );
    });

    it("al pasar a registro manual con historial vuelve al preview", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 2 });
        const { result } = renderHook(() =>
            useAthleteRunSessionMenu({
                sessionId: 42,
                isOnline: true,
                syncPendingCount: 0,
                progressPendingStepCount: 0,
                finishSession: vi.fn(),
            }),
        );

        act(() => {
            result.current.switchToManualLog();
        });

        expect(navigate).toHaveBeenCalledWith(-1);
    });

    it("al terminar sin red sustituye el run por la lista", async () => {
        const { result } = renderHook(() =>
            useAthleteRunSessionMenu({
                sessionId: 42,
                isOnline: false,
                syncPendingCount: 0,
                progressPendingStepCount: 0,
                finishSession: vi.fn(),
            }),
        );

        await act(async () => {
            await result.current.confirmTerminateSession();
        });

        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions", {
            replace: true,
        });
    });
});
