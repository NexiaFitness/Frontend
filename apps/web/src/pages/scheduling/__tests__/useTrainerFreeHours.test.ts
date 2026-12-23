/**
 * useTrainerFreeHours.test.ts — Las horas son las del día elegido, aunque el anterior conteste tarde.
 * @author Frontend Team
 * @since 9.2.0
 */

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { read, schedule } = vi.hoisted(() => ({ read: vi.fn(), schedule: vi.fn() }));
vi.mock("@nexia/shared/api/schedulingApi", () => ({
    useGetAvailableSlotsMutation: () => [read],
    useGetTrainerAvailabilityQuery: schedule,
}));

import { useTrainerFreeHours } from "@nexia/shared/hooks/scheduling/useTrainerFreeHours";

const slotsAt = (hour: string) => ({
    available_slots: [{ start_time: `${hour}:00:00`, end_time: `${hour}:50:00`, duration_minutes: 50 }],
});

describe("useTrainerFreeHours", () => {
    beforeEach(() => {
        read.mockReset();
        schedule.mockReset().mockReturnValue({ data: [], isLoading: false });
    });

    it("la respuesta tardía del día anterior no pisa la del día elegido", async () => {
        const answer: Record<string, (value: unknown) => void> = {};
        read.mockImplementation(({ date }: { date: string }) => ({
            unwrap: () => new Promise((resolve) => (answer[date] = resolve)),
        }));
        const { result, rerender } = renderHook(({ date }) => useTrainerFreeHours(34, date, 60), {
            initialProps: { date: "2099-12-28" },
        });
        rerender({ date: "2099-12-29" });
        await act(async () => answer["2099-12-29"](slotsAt("17")));
        await act(async () => answer["2099-12-28"](slotsAt("09")));
        expect(result.current.slots.map((slot) => slot.start_time)).toEqual(["17:00"]);
        expect(result.current.notice).toBeNull();
    });

    it("pide las horas según la duración, y otra vez si cambia", async () => {
        read.mockReturnValue({ unwrap: () => Promise.resolve(slotsAt("09")) });
        const { result, rerender } = renderHook(({ minutes }) => useTrainerFreeHours(34, "2099-12-28", minutes), {
            initialProps: { minutes: 90 },
        });
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(read).toHaveBeenLastCalledWith({ trainer_id: 34, date: "2099-12-28", duration_minutes: 90, exclude_session_id: null });
        rerender({ minutes: 45 });
        expect(result.current.isLoading).toBe(true);
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(read).toHaveBeenLastCalledWith({ trainer_id: 34, date: "2099-12-28", duration_minutes: 45, exclude_session_id: null });
    });

    it("sin duración todavía, pide las de una hora", async () => {
        read.mockReturnValue({ unwrap: () => Promise.resolve(slotsAt("09")) });
        const { result } = renderHook(() => useTrainerFreeHours(34, "2099-12-28", 0));
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(read).toHaveBeenLastCalledWith({ trainer_id: 34, date: "2099-12-28", duration_minutes: 60, exclude_session_id: null });
    });

    it("un fallo se dice, y no como un día sin horas", async () => {
        read.mockReturnValue({ unwrap: () => Promise.reject(new Error("500")) });
        const { result } = renderHook(() => useTrainerFreeHours(34, "2099-12-28", 60));
        expect(result.current.isLoading).toBe(true);
        await waitFor(() => expect(result.current.notice).toMatch(/^No se han podido leer/));
    });
});
