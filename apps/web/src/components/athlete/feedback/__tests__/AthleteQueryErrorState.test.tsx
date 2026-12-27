/**
 * AthleteQueryErrorState.test.tsx — Reintentar primary y Volver ghost-primary.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AthleteQueryErrorState } from "../AthleteQueryErrorState";

describe("AthleteQueryErrorState", () => {
    it("ofrece Reintentar primary y Volver ghost-primary", () => {
        const onRetry = vi.fn();
        const onBack = vi.fn();
        render(
            <AthleteQueryErrorState
                title="No pudimos cargar tu registro"
                body="Comprueba la conexión e inténtalo de nuevo."
                onRetry={onRetry}
                onBack={onBack}
                backLabel="Volver a la sesión"
            />
        );

        const retry = screen.getByRole("button", { name: /Reintentar/i });
        const back = screen.getByRole("button", { name: /Volver a la sesión/i });
        expect(retry.className).toMatch(/from-\[hsl\(190,100%,45%\)\]/);
        expect(back.className).toMatch(/text-primary/);
        expect(back.className).not.toMatch(/bg-secondary/);

        fireEvent.click(retry);
        fireEvent.click(back);
        expect(onRetry).toHaveBeenCalledTimes(1);
        expect(onBack).toHaveBeenCalledTimes(1);
    });
});
