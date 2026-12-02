/**
 * navbarPresentation.ts — Navbar unificada premium (público + dashboard).
 */

import { cn } from "@/lib/utils";
import { NEXIA_DIVIDER_GLOW } from "@/components/ui/surface/nexiaDividerPresentation";

const NAVBAR_SHELL_BASE = cn(
    "relative sticky top-0 z-50",
    "pt-[env(safe-area-inset-top)]",
    "backdrop-blur-xl supports-[backdrop-filter]:backdrop-blur-md",
    "shadow-[0_10px_36px_-18px] shadow-black/50",
    "ring-1 ring-inset ring-primary/10"
);

export const NAVBAR_SHELL_PUBLIC = cn(
    NAVBAR_SHELL_BASE,
    "bg-background/88 supports-[backdrop-filter]:bg-background/72"
);

export const NAVBAR_SHELL_DASHBOARD = cn(
    NAVBAR_SHELL_BASE,
    "bg-sidebar/92 supports-[backdrop-filter]:bg-sidebar/78"
);

export const NAVBAR_SHELL_HEIGHT = {
    public: "h-navbar-mobile lg:h-navbar-desktop",
    dashboard: "h-navbar-dashboard-mobile lg:h-navbar-dashboard-desktop",
} as const;

export const NAVBAR_SHELL_INNER =
    "flex h-full w-full items-center justify-between px-4 py-0 sm:px-6 lg:px-8";

export const NAVBAR_SHELL_BOTTOM_DIVIDER = cn(
    "pointer-events-none absolute inset-x-0 bottom-0 z-10 px-3 sm:px-6",
    NEXIA_DIVIDER_GLOW
);

export const NAVBAR_PUBLIC_LINK = cn(
    "rounded-lg px-1 text-base font-medium text-foreground/85 transition-colors duration-200",
    "hover:text-primary active:text-primary/90",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
);

export type NavbarPublicAppearance = "default" | "landing" | "landing-scrolled" | "auth";

const NAVBAR_SHELL_LANDING = cn(
    "absolute inset-x-0 top-0 z-50",
    "pt-[env(safe-area-inset-top)]",
    "transition-[background-color,box-shadow,backdrop-filter] duration-300 motion-reduce:transition-none"
);

const NAVBAR_SHELL_LANDING_SCROLLED = cn(
    "bg-background/95 supports-[backdrop-filter]:bg-background/82",
    "supports-[backdrop-filter]:backdrop-blur-md",
    "shadow-[0_10px_36px_-18px] shadow-black/50"
);

export const NAVBAR_SHELL_LANDING_INNER = cn(
    NAVBAR_SHELL_INNER,
    "px-[clamp(1.375rem,5vw,5.5rem)] sm:px-[clamp(1.375rem,5vw,5.5rem)] lg:px-[clamp(1.375rem,5vw,5.5rem)]"
);

export const NAVBAR_LANDING_LOGO_SIZE = "w-32 sm:w-36 lg:w-56 xl:w-60";
export const NAVBAR_LANDING_LOGO_ALIGNMENT = "-translate-x-[6.34%]";
export const NAVBAR_LOGO_NEON_ACCENT = cn(
    "pointer-events-none absolute -inset-y-1/4 right-[2%] z-0 w-[38%] rounded-full opacity-90 blur-lg",
    "bg-[radial-gradient(ellipse_at_center,rgba(0,194,255,0.58)_0%,rgba(0,160,255,0.28)_42%,transparent_78%)]"
);
export const NAVBAR_LANDING_LINK = cn(
    NAVBAR_PUBLIC_LINK,
    "inline-flex min-h-touch items-center text-sm text-white sm:px-2 lg:text-base"
);
export const NAVBAR_LANDING_ACTIONS = "flex items-center gap-6";

export function navbarShellClass(
    variant: "public" | "dashboard",
    publicAppearance: NavbarPublicAppearance = "default",
): string {
    if (variant === "public" && publicAppearance === "auth") {
        return cn("relative z-50 shrink-0 pt-[env(safe-area-inset-top)]", NAVBAR_SHELL_HEIGHT.public);
    }

    if (variant === "public" && publicAppearance !== "default") {
        return cn(
            NAVBAR_SHELL_LANDING,
            NAVBAR_SHELL_HEIGHT.public,
            publicAppearance === "landing-scrolled" && NAVBAR_SHELL_LANDING_SCROLLED,
        );
    }

    return cn(
        variant === "public" ? NAVBAR_SHELL_PUBLIC : NAVBAR_SHELL_DASHBOARD,
        NAVBAR_SHELL_HEIGHT[variant]
    );
}
