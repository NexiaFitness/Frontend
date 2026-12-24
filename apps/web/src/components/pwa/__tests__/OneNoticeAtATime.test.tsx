/**
 * OneNoticeAtATime.test.tsx — «Versión nueva» e «instalar la app» no salen a la vez.
 * Contexto: los dos van abajo. El primero que sale se queda; el otro espera.
 * @author Frontend Team
 * @since 9.2.0
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { InstallPromptChip, InstallPromptSheet } from "@/components/athlete/pwa";
import { useLandingInstallPrompt } from "@/hooks/athlete/useLandingInstallPrompt";
import { NexiaPremiumModal } from "@/components/ui/modals";
import { PwaUpdateBannerHost } from "../PwaUpdateBannerHost";
import { PWA_UPDATE_BANNER_SPACE } from "../pwaUpdateBannerPresentation";

const update = vi.hoisted(() => ({ isWaiting: false, set: vi.fn() }));

vi.mock("virtual:pwa-register/react", () => ({
    useRegisterSW: () => ({ needRefresh: [update.isWaiting, update.set], updateServiceWorker: vi.fn() }),
}));

function Landing() {
    const install = useLandingInstallPrompt();
    return (
        <>
            {install.showChip ? <InstallPromptChip variant="landing" onClick={install.openSheet} /> : null}
            <InstallPromptSheet isOpen={install.isSheetOpen} onClose={install.closeSheet} platform={install.platform} />
        </>
    );
}

const page = (body: React.ReactNode) => (
    <MemoryRouter>
        <PwaUpdateBannerHost />
        {body}
    </MemoryRouter>
);
const banner = () => screen.queryByTestId("pwa-update-banner");
const sheet = () => screen.queryByRole("dialog", { name: "Añade NEXIA a tu pantalla de inicio" });
const space = () => document.documentElement.style.getPropertyValue(PWA_UPDATE_BANNER_SPACE);
const chip = () => screen.queryByRole("button", { name: "Instala NEXIA para acceder más rápido" });

beforeEach(() => {
    localStorage.clear();
    update.isWaiting = false;
});

describe("avisos de la parte de abajo", () => {
    it("con la hoja de instalar abierta, «versión nueva» espera a que se cierre", () => {
        const view = render(page(<Landing />));
        expect(sheet()).toBeInTheDocument();
        update.isWaiting = true;
        view.rerender(page(<Landing />));
        expect(banner()).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
        expect(sheet()).not.toBeInTheDocument();
        expect(banner()).toBeInTheDocument();
        expect(chip()).not.toBeInTheDocument();
    });

    it("con «versión nueva» en pantalla no se ofrece instalar; al posponerla queda el recordatorio", () => {
        update.isWaiting = true;
        const view = render(page(null));
        expect(banner()).toBeInTheDocument();
        view.rerender(page(<Landing />));
        expect(sheet()).not.toBeInTheDocument();
        expect(chip()).not.toBeInTheDocument();
        update.isWaiting = false;
        view.rerender(page(<Landing />));
        expect(chip()).toBeInTheDocument();
        expect(sheet()).not.toBeInTheDocument();
    });

    it("no tapa una ventana abierta", () => {
        update.isWaiting = true;
        const modal = (isOpen: boolean) => (
            <NexiaPremiumModal isOpen={isOpen} onClose={vi.fn()} title="Dar de baja a Lia Costa">
                <p>Motivo</p>
            </NexiaPremiumModal>
        );
        const view = render(page(modal(true)));
        expect(banner()).not.toBeInTheDocument();
        view.rerender(page(modal(false)));
        expect(banner()).toBeInTheDocument();
    });

    it("la página reserva su alto hasta que se pospone, también mientras hay una ventana delante", () => {
        const tall = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(140);
        const modal = (isOpen: boolean) => (
            <NexiaPremiumModal isOpen={isOpen} onClose={vi.fn()} title="Dar de baja a Lia Costa">
                <p>Motivo</p>
            </NexiaPremiumModal>
        );
        const view = render(page(modal(false)));
        expect(space()).toBe("");
        update.isWaiting = true;
        view.rerender(page(modal(false)));
        expect(space()).toBe("140px");
        view.rerender(page(modal(true)));
        expect(banner()).not.toBeInTheDocument();
        expect(space()).toBe("140px");
        update.isWaiting = false;
        view.rerender(page(modal(false)));
        expect(space()).toBe("");
        tall.mockRestore();
    });
});
