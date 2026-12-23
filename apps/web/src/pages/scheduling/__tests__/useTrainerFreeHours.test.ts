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
        const { result, rerender } = renderHook(({ date }) => useTrainerFreeHours(34, date), {
            initialProps: { date: "2026-12-28" },
        });
        rerender({ date: "2026-12-29" });
        await act(async () => answer["2026-12-29"](slotsAt("17")));
        await act(async () => answer["2026-12-28"](slotsAt("09")));
        expect(result.current.slots.map((slot) => slot.start_time)).toEqual(["17:00"]);
        expect(result.current.notice).toBeNull();
    });

    it("un fallo se dice, y no como un día sin horas", async () => {
        read.mockReturnValue({ unwrap: () => Promise.reject(new Error("500")) });
        const { result } = renderHook(() => useTrainerFreeHours(34, "2026-12-28"));
        expect(result.current.isLoading).toBe(true);
        await waitFor(() => expect(result.current.notice).toMatch(/^No se han podido leer/));
    });
});
