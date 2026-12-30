/**
 * athleteOnboardingPresentation.ts — Copy y clases del alta de atleta.
 * Contexto: wizard `/onboarding/athlete` y su estado de carga/error.
 * Contratos: DESIGN_PREMIUM.md §5.2 (pantalla vs Alert) y §5.3 (formularios premium),
 * agent.md §11.
 *
 * @author Frontend Team
 * @since v10.4.1
 * @updated v10.4.2 - Card del wizard: PLATFORM_FORM_SHELL + tokens de cabecera onboarding
 */

import { cn } from "@/lib/utils";
import { ATHLETE_CHROME_BAR, ATHLETE_PAGE_X } from "@/components/athlete/layout/athleteLayoutClasses";
import {
    PLATFORM_FORM_BODY,
    PLATFORM_FORM_DIVIDER,
    PLATFORM_FORM_SHELL,
    PLATFORM_ONBOARDING_PAGE_EYEBROW,
    PLATFORM_ONBOARDING_PAGE_SUBTITLE,
    PLATFORM_ONBOARDING_PAGE_TITLE,
} from "@/components/ui/forms/platformFormPresentation";

export const ATHLETE_ONBOARDING_SHELL = "min-h-screen bg-background";

export const ATHLETE_ONBOARDING_PAGE = cn(
    ATHLETE_PAGE_X,
    "mx-auto w-full max-w-lg pt-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:max-w-2xl lg:pb-12",
);

export const ATHLETE_ONBOARDING_FOOTER = cn(
    ATHLETE_CHROME_BAR,
    "fixed inset-x-0 bottom-0 z-30 p-4",
    "lg:static lg:mt-8 lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0 lg:backdrop-blur-none",
);

export const ATHLETE_ONBOARDING_STEP_ROW = "flex items-center justify-between gap-3";

export const ATHLETE_ONBOARDING_STEP_LABEL = cn(
    PLATFORM_ONBOARDING_PAGE_EYEBROW,
    "min-w-0 flex-1",
);

export const ATHLETE_ONBOARDING_PAGE_TITLE_CLASS = PLATFORM_ONBOARDING_PAGE_TITLE;

export const ATHLETE_ONBOARDING_PAGE_SUBTITLE_CLASS = PLATFORM_ONBOARDING_PAGE_SUBTITLE;

export const ATHLETE_ONBOARDING_FORM_CARD = PLATFORM_FORM_SHELL;

export const ATHLETE_ONBOARDING_FORM_DIVIDER = PLATFORM_FORM_DIVIDER;

export const ATHLETE_ONBOARDING_FORM_BODY = PLATFORM_FORM_BODY;

export const ATHLETE_ONBOARDING_EXIT_BUTTON =
    "min-h-touch-athlete w-fit shrink-0 px-2 normal-case tracking-normal";

export const ATHLETE_ONBOARDING_PROGRESS_TRACK = "h-1.5 w-full overflow-hidden rounded-full bg-muted";

export const ATHLETE_ONBOARDING_EXIT_LABEL = "Salir";
export const ATHLETE_ONBOARDING_RETRY_LABEL = "Reintentar";

export const ATHLETE_ONBOARDING_PROFILE_ERROR = {
    notFound: {
        title: "No encontramos tu ficha",
        body: "Tu acceso está creado, pero todavía no hay un perfil de atleta. Pide a tu centro que revise el alta e inténtalo de nuevo.",
    },
    loadFailed: {
        title: "No pudimos cargar tu perfil",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
} as const;

export function athleteOnboardingProgressWidth(step: number, total: number): string {
    const pct = Math.round(((step + 1) / total) * 100);
    return `${pct}%`;
}
