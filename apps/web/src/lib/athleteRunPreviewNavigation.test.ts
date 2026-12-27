/**
 * athleteRunPreviewNavigation.test.ts — Salir de /run sin dejar el guiado bajo el preview.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    consumeAthletePreviewManualLog,
    leaveAthleteRunToPreview,
} from "./athleteRunPreviewNavigation";

describe("leaveAthleteRunToPreview", () => {
    const navigate = vi.fn();

    beforeEach(() => {
        navigate.mockClear();
        consumeAthletePreviewManualLog(42);
        consumeAthletePreviewManualLog(7);
    });

    it("con historial vuelve al preview anterior", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 2 });
        leaveAthleteRunToPreview(navigate, 42);
        expect(navigate).toHaveBeenCalledWith(-1);
        expect(consumeAthletePreviewManualLog(42)).toBe(false);
    });

    it("con historial y registro manual marca el preview al volver", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 1 });
        leaveAthleteRunToPreview(navigate, 42, { modeLog: true });
        expect(navigate).toHaveBeenCalledWith(-1);
        expect(consumeAthletePreviewManualLog(42)).toBe(true);
        expect(consumeAthletePreviewManualLog(42)).toBe(false);
    });

    it("sin historial sustituye /run por el preview", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 0 });
        leaveAthleteRunToPreview(navigate, 42, {
            modeLog: true,
            state: { from: "agenda" },
        });
        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions/42?mode=log", {
            replace: true,
            state: { from: "agenda" },
        });
    });
});
