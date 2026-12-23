/**
 * layersOutsideOpener.test.tsx — SidePanel y BottomSheet se pintan fuera de quien los abre.
 * Contexto: un padre con desenfoque o transformación encierra lo que lleva `fixed`. La campana
 * está en la barra superior, que desenfoca, y su panel medía lo que la barra.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BottomSheet } from "../BottomSheet";
import { SidePanel } from "../SidePanel";

const LAYERS = [
    ["SidePanel", (onClose: () => void) => <SidePanel isOpen onClose={onClose} ariaLabel="Capa">Contenido</SidePanel>],
    ["BottomSheet", (onClose: () => void) => <BottomSheet isOpen onClose={onClose} title="Capa">Contenido</BottomSheet>],
] as const;

describe.each(LAYERS)("%s abierto desde la barra superior", (_name, layer) => {
    it("no queda dentro de la barra", () => {
        render(<header data-testid="barra">{layer(vi.fn())}</header>);

        const dialog = screen.getByRole("dialog", { name: "Capa" });
        expect(screen.getByTestId("barra")).not.toContainElement(dialog);
        expect(dialog).toHaveTextContent("Contenido");
    });

    it("se cierra al pulsar fuera", () => {
        const onClose = vi.fn();
        render(<header>{layer(onClose)}</header>);

        const backdrop = screen.getByRole("dialog").previousElementSibling;
        expect(backdrop).not.toBeNull();
        fireEvent.click(backdrop as Element);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
