/**
 * buttonPresentation.ts — Estilos compartidos por acciones y enlaces con aspecto de botón.
 * Contexto: Button utiliza estas variantes en formularios. La portada las usa en un enlace de navegación.
 * Mantenimiento: La semántica y los estados de carga siguen a cargo del componente que renderiza el control.
 * @author Frontend Team
 * @since v5.0.0
 */

import { cn } from "@/lib/utils";

export type ButtonVariant =
    | "default"
    | "primary"
    | "destructive"
    | "danger"
    | "outline"
    | "outline-primary"
    | "outline-destructive"
    | "secondary"
    | "ghost"
    | "ghost-primary"
    | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const baseStyles =
    "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

/** Canónico premium: borde + tinte glass (footer Eliminar, modales confirmación). Ver DESIGN_PREMIUM §4.4. */
const destructiveOutlineStyles =
    "rounded-lg border border-destructive/30 bg-destructive/20 text-destructive hover:bg-destructive/30 hover:border-destructive/50";

const variantStyles: Record<ButtonVariant, string> = {
    default:
        "border border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
    primary:
        "border border-transparent bg-gradient-to-r from-[hsl(190,100%,45%)] to-[hsl(210,100%,55%)] text-primary-foreground shadow-[0_0_20px_-4px_hsl(190,100%,50%,0.4)] hover:shadow-[0_0_28px_-4px_hsl(190,100%,50%,0.6)] hover:brightness-110 active:brightness-95 disabled:brightness-100",
    destructive: destructiveOutlineStyles,
    danger: destructiveOutlineStyles,
    outline:
        "border border-primary text-primary bg-transparent hover:bg-primary/10",
    // Secundaria premium (marco cyan) — design/platform/05_ACTION_HIERARCHY.md §1 nivel 3
    "outline-primary":
        "rounded-lg border border-primary/30 bg-primary/20 text-primary hover:bg-primary/30 hover:border-primary/50",
    "outline-destructive": destructiveOutlineStyles,
    secondary:
        "border border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost:
        "border border-transparent hover:bg-accent hover:text-accent-foreground",
    "ghost-primary":
        "border border-transparent bg-transparent text-primary hover:bg-primary/10",
    link:
        "border border-transparent text-primary underline-offset-4 hover:underline",
};

/** El primario sin poder pulsarse es gris: un degradado apagado parece activo. Cargando, no se usa. */
export const NEXIA_BUTTON_PRIMARY_DISABLED =
    "disabled:border-border disabled:bg-muted disabled:bg-none disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none";

const sizeStyles: Record<ButtonSize, string> = {
    sm: "h-9 rounded-md px-3",
    md: "h-9 rounded-md px-4",
    lg: "h-9 rounded-md px-8",
    icon: "h-9 w-9",
};

export function buttonClass(variant: ButtonVariant, size: ButtonSize, ...classes: (string | false)[]) {
    return cn(baseStyles, variantStyles[variant], sizeStyles[size], ...classes);
}
