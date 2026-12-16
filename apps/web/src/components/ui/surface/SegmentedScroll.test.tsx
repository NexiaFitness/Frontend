/**
 * SegmentedScroll.test.tsx — La máscara sigue al recorte real, no al primer ítem.
 */

import { act, render } from "@testing-library/react";
import { SegmentedScroll } from "./SegmentedScroll";
import { nexiaSegmentedScrollMaskClass } from "./platformPremiumPresentation";

function setMetrics(
    el: HTMLElement,
    scrollLeft: number,
    clientWidth: number,
    scrollWidth: number,
) {
    Object.defineProperty(el, "scrollLeft", { configurable: true, get: () => scrollLeft });
    Object.defineProperty(el, "clientWidth", { configurable: true, get: () => clientWidth });
    Object.defineProperty(el, "scrollWidth", { configurable: true, get: () => scrollWidth });
}

describe("SegmentedScroll", () => {
    it("no difumina el primer ítem cuando el scroll está al inicio y cabe todo", () => {
        const { container } = render(
            <SegmentedScroll>
                <span>20 días</span>
            </SegmentedScroll>,
        );
        const el = container.firstElementChild as HTMLElement;
        expect(el.className).not.toContain("mask-image");
    });

    it("con overflow al inicio solo desvanece el borde final", () => {
        const { container } = render(
            <SegmentedScroll>
                <span>20 días</span>
            </SegmentedScroll>,
        );
        const el = container.firstElementChild as HTMLElement;
        setMetrics(el, 0, 240, 480);
        act(() => {
            el.dispatchEvent(new Event("scroll"));
        });
        expect(el.className).toContain(
            nexiaSegmentedScrollMaskClass({ start: false, end: true }),
        );
        expect(el.className).not.toContain("transparent,black_12px");
    });
});
