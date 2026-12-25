/**
 * pwaUpdateBannerPresentation.ts — Textos y clases del aviso «versión nueva».
 * @author Frontend Team
 * @since 9.2.0
 */

import { cn } from "@/lib/utils";
import { NEXIA_GLASS_CARD } from "@/components/ui/surface/glassSurfacePresentation";
import { NEXIA_LAYER_SURFACE } from "@/components/ui/surface/layerPresentation";

export const PWA_UPDATE_BANNER_COPY = {
    title: "Hay una versión nueva de NEXIA",
    body: "Un toque y sigues con la última versión — tus datos no se pierden.",
    action: "Actualizar ahora",
    dismiss: "Más tarde",
} as const;

/** Alto que ocupa: el contenido del panel lo reserva por abajo (DashboardShell y PublicLayout). */
export const PWA_UPDATE_BANNER_SPACE = "--pwa-update-banner-height";

/**
 * Va sobre contenido: lleva el fondo de las ventanas para que se lea.
 * Con barra de botones abajo (DashboardFixedFooter) se pone encima, para no tapar «Guardar».
 * En móvil va sin la segunda frase: con ella tapaba los enlaces del login.
 */
export const pwaUpdateBannerShellClass = cn(
    NEXIA_GLASS_CARD,
    NEXIA_LAYER_SURFACE,
    "fixed inset-x-4 bottom-[calc(1rem+max(var(--dashboard-fixed-footer-height,0px),var(--athlete-bottom-nav-height,0px),var(--app-bottom-nav-height,0px)))] z-[100] mx-auto flex max-w-lg flex-col gap-1 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 sm:justify-between lg:inset-x-auto lg:right-6 lg:bottom-[calc(1.5rem+max(var(--dashboard-fixed-footer-height,0px),var(--athlete-bottom-nav-height,0px),var(--app-bottom-nav-height,0px)))]"
);

export const pwaUpdateBannerTitleClass = "text-sm font-semibold text-foreground";
export const pwaUpdateBannerActionClass = "min-h-11 lg:min-h-9";
export const pwaUpdateBannerBodyClass = "hidden sm:block text-xs text-muted-foreground";
