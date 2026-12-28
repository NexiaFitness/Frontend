/**
 * useAthleteRunForceFinish.test.ts — El menú cierra igual que Finalizar sesión.
 */

import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AthletePendingSyncError } from "@nexia/shared/offline/athleteSessionPendingWork";
import { useAthleteRunForceFinish } from "./useAthleteRunForceFinish";

describe("useAthleteRunForceFinish", () => {
    it("sin red deja el cierre en finishSession aunque haya cola pendiente", async () => {
        const finishSession = vi.fn().mockResolvedValue("offline");
        const onError = vi.fn();
        const { result } = renderHook(() =>
            useAthleteRunForceFinish({ finishSession, onError })
        );

        let outcome: string | false = false;
        await act(async () => {
            outcome = await result.current.forceFinishSession();
        });

        expect(finishSession).toHaveBeenCalledTimes(1);
        expect(outcome).toBe("offline");
        expect(onError).not.toHaveBeenCalled();
    });

    it("si el servidor rechazó un registro, no cierra y usa el aviso de rechazo", async () => {
        const finishSession = vi
            .fn()
            .mockRejectedValue(new AthletePendingSyncError(1));
        const onError = vi.fn();
        const { result } = renderHook(() =>
            useAthleteRunForceFinish({ finishSession, onError })
        );

        let outcome: string | false = "synced";
        await act(async () => {
            outcome = await result.current.forceFinishSession();
        });

        expect(outcome).toBe(false);
        expect(onError).toHaveBeenCalledWith(
            "El servidor no aceptó un registro guardado en el móvil. Puedes corregirlo, reintentarlo o descartarlo sabiendo que se pierde."
        );
    });
});
