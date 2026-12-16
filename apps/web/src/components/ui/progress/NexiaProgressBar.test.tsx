/**
 * NexiaProgressBar.test.tsx — El relleno puede nacer a la derecha sin cambiar el valor.
 */

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NexiaProgressBar } from "./NexiaProgressBar";

describe("NexiaProgressBar", () => {
    it("el relleno nace a la izquierda", () => {
        render(<NexiaProgressBar value={40} aria-label="altas" />);
        const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
        expect(fill.style.width).toBe("40%");
        expect(fill.className).not.toContain("ml-auto");
    });

    it("origin end apoya el relleno en el borde derecho", () => {
        render(<NexiaProgressBar value={40} origin="end" aria-label="bajas" />);
        const fill = screen.getByRole("progressbar").firstElementChild as HTMLElement;
        expect(fill.style.width).toBe("40%");
        expect(fill.className).toContain("ml-auto");
    });
});
