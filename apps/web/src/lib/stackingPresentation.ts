/**
 * stackingPresentation.ts — Capas z-index canónicas (dashboard / overlays).
 *
 * Fuente numérica: theme.extend.zIndex en tailwind.config.js.
 * Referencias: navbar z-navbar (50), modales z-modal (100), popovers z-popover (200),
 * menú usuario z-menu (250), toasts z-toast (9999). PWA: design/atleta/pwa/AUDITORIA.md.
 */

/** Rail dashboard + panel B1 hover (por encima del contenido; por debajo de navbar). */
export const Z_DASHBOARD_SIDEBAR = "z-sidebar";

/** Flyouts portalados al body (disclosure Centros en rail 4rem). */
export const Z_DASHBOARD_SIDEBAR_FLYOUT = "z-dropdown";