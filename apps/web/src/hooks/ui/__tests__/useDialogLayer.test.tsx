/**
 * useDialogLayer.test.tsx — Con una ventana sobre un panel, Escape cierra solo la de encima.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { SidePanel } from "@/components/ui/layout/SidePanel";

function Stack({ panel, modal, onPanel, onModal }: { panel: boolean; modal: boolean; onPanel: () => void; onModal: () => void }) {
    return (
        <>
            <button type="button">Abrir</button>
            <SidePanel isOpen={panel} onClose={onPanel} ariaLabel="Lia Costa" header={{ title: "Lia Costa" }}>
                <button type="button">Reasignar</button>
            </SidePanel>
            <NexiaPremiumModal isOpen={modal} onClose={onModal} title="Reasignar a Lia Costa">
                <button type="button">Guardar</button>
            </NexiaPremiumModal>
        </>
    );
}

describe("capas sobre la página", () => {
    it("Escape cierra la ventana y deja el panel; después, el panel", () => {
        const onPanel = vi.fn();
        const onModal = vi.fn();
        const { rerender } = render(<Stack panel modal={false} onPanel={onPanel} onModal={onModal} />);
        rerender(<Stack panel modal onPanel={onPanel} onModal={onModal} />);
        fireEvent.keyDown(document, { key: "Escape" });
        expect(onModal).toHaveBeenCalledTimes(1);
        expect(onPanel).not.toHaveBeenCalled();
        rerender(<Stack panel modal={false} onPanel={onPanel} onModal={onModal} />);
        fireEvent.keyDown(document, { key: "Escape" });
        expect(onPanel).toHaveBeenCalledTimes(1);
    });

    it("el foco entra, no se escapa con el tabulador y vuelve al cerrar", () => {
        const { rerender } = render(<Stack panel={false} modal={false} onPanel={vi.fn()} onModal={vi.fn()} />);
        const opener = screen.getByRole("button", { name: "Abrir" });
        opener.focus();
        rerender(<Stack panel modal={false} onPanel={vi.fn()} onModal={vi.fn()} />);
        expect(screen.getByRole("dialog", { name: "Lia Costa" })).toHaveFocus();
        screen.getByRole("button", { name: "Reasignar" }).focus();
        fireEvent.keyDown(document, { key: "Tab" });
        expect(screen.getByRole("button", { name: "Cerrar" })).toHaveFocus();
        rerender(<Stack panel={false} modal={false} onPanel={vi.fn()} onModal={vi.fn()} />);
        expect(opener).toHaveFocus();
    });
});
