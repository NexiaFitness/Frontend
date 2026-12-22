/**
 * OrgLineChart.test.tsx — Las fechas del eje salen del ancho real, no de un número fijo.
 * Contexto: protege el uso de axisLabelCount dentro del gráfico; la cuenta tiene su propio test.
 * Notas de mantenimiento: recharts mide con ResizeObserver, que jsdom no tiene.
 * @author Frontend Team
 * @since 9.1.0
 */

import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OrgSeriesPoint } from "@nexia/shared";
import { OrgLineChart } from "../OrgLineChart";
import { axisLabelCount } from "../orgEvolutionCopy";

const points: OrgSeriesPoint[] = Array.from({ length: 12 }, (_, index) => {
    const day = String(index + 10);
    return { start: `2026-11-${day}`, end: `2026-11-${day}`, value: 0.5, completed: 5, due: 10, count: null };
});

function datesAt(width: number): string[] {
    const observers: ResizeObserverCallback[] = [];
    vi.stubGlobal(
        "ResizeObserver",
        class {
            constructor(callback: ResizeObserverCallback) {
                observers.push(callback);
            }
            observe() {}
            unobserve() {}
            disconnect() {}
        },
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, width, 200));
    const view = render(<OrgLineChart points={points} unit="percent" label="Cumplimiento" />);
    const entry = { contentRect: new DOMRect(0, 0, width, 200) } as ResizeObserverEntry;
    act(() => observers.forEach((notify) => notify([entry], {} as ResizeObserver)));
    const dates = view.container.querySelectorAll(".recharts-xAxis .recharts-cartesian-axis-tick-value");
    const texts = Array.from(dates, (node) => node.textContent ?? "");
    view.unmount();
    return texts;
}

describe("OrgLineChart", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it("en móvil pinta menos fechas que en escritorio", () => {
        const phone = datesAt(295);
        const desktop = datesAt(900);
        expect(phone).toHaveLength(axisLabelCount(295));
        expect(desktop.length).toBeGreaterThan(phone.length);
    });
});
