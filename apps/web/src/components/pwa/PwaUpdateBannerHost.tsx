/**
 * PwaUpdateBannerHost.tsx — Aviso de que hay una versión nueva esperando.
 * Contexto: montado una vez en App. Con una ventana abierta espera a que se cierre, y mientras está
 * en pantalla no sale el de instalar la app (screenLayers).
 * Publica su alto para que el final de la página se pueda llevar por encima. Lo mantiene mientras
 * espera a una ventana: si lo quitara, la página de detrás saltaría.
 * @author Frontend Team
 * @since v5.x
 * @updated 9.2.0 — Un aviso cada vez y nunca sobre una ventana
 */

import { useLayoutEffect, useRef } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/buttons";
import { useHasOpenLayer, useShownNotice } from "@/hooks/ui/screenLayers";
import {
    PWA_UPDATE_BANNER_COPY,
    PWA_UPDATE_BANNER_SPACE,
    pwaUpdateBannerActionClass,
    pwaUpdateBannerBodyClass,
    pwaUpdateBannerShellClass,
    pwaUpdateBannerTitleClass,
} from "./pwaUpdateBannerPresentation";
import { shouldShowPwaUpdateBanner } from "./pwaUpdateBannerVisibility";

export function PwaUpdateBannerHost(): JSX.Element | null {
    const location = useLocation();
    const {
        needRefresh: [needRefresh, setNeedRefresh],
        updateServiceWorker,
    } = useRegisterSW({
        immediate: true,
    });

    const hasOpenLayer = useHasOpenLayer();
    const isPending = shouldShowPwaUpdateBanner(location.pathname, needRefresh);
    const isShown = isPending && !hasOpenLayer;
    const bannerRef = useRef<HTMLElement>(null);
    useShownNotice(isShown);

    useLayoutEffect(() => {
        if (!isPending) return undefined;
        return () => {
            document.documentElement.style.removeProperty(PWA_UPDATE_BANNER_SPACE);
        };
    }, [isPending]);

    useLayoutEffect(() => {
        const banner = bannerRef.current;
        if (!isShown || !banner) return undefined;
        const publish = () =>
            document.documentElement.style.setProperty(PWA_UPDATE_BANNER_SPACE, `${banner.offsetHeight}px`);
        publish();
        const resizes = new ResizeObserver(publish);
        resizes.observe(banner);
        return () => resizes.disconnect();
    }, [isShown]);

    if (!isShown) return null;

    const applyUpdate = (): void => {
        void updateServiceWorker(true);
    };

    return (
        <aside
            ref={bannerRef}
            className={pwaUpdateBannerShellClass}
            role="region"
            aria-label={PWA_UPDATE_BANNER_COPY.title}
            data-testid="pwa-update-banner"
        >
            <div className="min-w-0 text-left">
                <p className={pwaUpdateBannerTitleClass}>{PWA_UPDATE_BANNER_COPY.title}</p>
                <p className={pwaUpdateBannerBodyClass}>{PWA_UPDATE_BANNER_COPY.body}</p>
            </div>
            <div className="flex shrink-0 gap-2">
                <Button type="button" variant="ghost-primary" size="sm" className={pwaUpdateBannerActionClass} onClick={() => setNeedRefresh(false)}>
                    {PWA_UPDATE_BANNER_COPY.dismiss}
                </Button>
                <Button type="button" variant="primary" size="sm" className={pwaUpdateBannerActionClass} onClick={applyUpdate}>
                    {PWA_UPDATE_BANNER_COPY.action}
                </Button>
            </div>
        </aside>
    );
}
