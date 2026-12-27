/**
 * RepeatWeekModal.test.tsx — Semanas que se ofrecen y confirmación antes de borrar sesiones.
 */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WeeklyStructureWeek } from "@nexia/shared/types/weeklyStructure";
import { RepeatWeekModal } from "../RepeatWeekModal";
import { buildWeekRepeatedToast } from "../repeatWeekPresentation";

const repeatWeek = vi.fn();
vi.mock("@nexia/shared/api/weeklyStructureApi", () => ({
    useRepeatWeeklyStructureWeekMutation: () => [repeatWeek, { isLoading: false }],
}));
const showSuccess = vi.fn();
vi.mock("@/components/ui/feedback", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/components/ui/feedback")>()),
    useToast: () => ({ showSuccess, showError: vi.fn() }),
}));

const week = (week_ordinal: number) =>
    ({ id: week_ordinal, week_ordinal, label: null, days: [] }) as unknown as WeeklyStructureWeek;

function renderModal(onClose = vi.fn()) {
    render(
        <RepeatWeekModal
            planId={1}
            blockId={2}
            blockStartDate="2099-01-05"
            week={week(1)}
            weeks={[week(1), week(2), week(3)]}
            onClose={onClose}
        />,
    );
    return onClose;
}

describe("RepeatWeekModal", () => {
    beforeEach(() => vi.clearAllMocks());

    it("solo ofrece las otras semanas del bloque", () => {
        renderModal();
        expect(screen.getAllByRole("checkbox")).toHaveLength(2);
        expect(screen.queryByText("Semana 4")).not.toBeInTheDocument();
    });

    it("si ya hay sesiones avisa de que se borran y solo entonces fuerza", async () => {
        repeatWeek.mockReturnValueOnce({ unwrap: () => Promise.reject({ status: 409 }) });
        repeatWeek.mockReturnValueOnce({
            unwrap: () =>
                Promise.resolve({ copied_week_ordinals: [2], sessions_copied: 1, sessions_skipped: 0 }),
        });
        const onClose = renderModal();
        fireEvent.click(screen.getByRole("checkbox", { name: /Semana 2/ }));
        fireEvent.click(screen.getByRole("button", { name: "Repetir semana" }));

        expect(await screen.findByText(/se borran todas las sesiones/)).toBeInTheDocument();
        expect(repeatWeek.mock.calls[0][0].body.force).toBe(false);

        fireEvent.click(screen.getByRole("button", { name: "Borrar y repetir" }));
        await waitFor(() => expect(onClose).toHaveBeenCalled());
        expect(repeatWeek.mock.calls[1][0].body).toEqual({ target_week_ordinals: [2], force: true });
        expect(showSuccess).toHaveBeenCalledWith("Semana repetida en 1 semana, con 1 sesión copiada.");
    });

    it("dice cuántas sesiones no se copiaron", () => {
        expect(
            buildWeekRepeatedToast({
                copied_week_ordinals: [2, 3],
                sessions_copied: 2,
                sessions_skipped: 1,
                sessions_skipped_past: 0,
            }),
        ).toBe(
            "Semana repetida en 2 semanas, con 2 sesiones copiadas. 1 sesión no se copió: el día ya está ocupado o queda fuera del bloque.",
        );
    });
});
