/**
 * trainingPlanHeaderPresentation.ts — Cabecera detalle de plan (paridad ClientHeader).
 *
 * Mobile-first: techo NEXIA_PORTAL; Volver a la izquierda bajo lg y a la derecha desde lg.
 * Doc: DESIGN_PREMIUM.md · 05_ACTION_HIERARCHY §2.1
 */

import { cn } from "@/lib/utils";
import { NEXIA_PORTAL_GREETING_SUBTITLE } from "@/components/athlete/account/athleteSettingsPresentation";
import {
    PLATFORM_PAGE_HEADING_STACK,
    PLATFORM_PAGE_TITLE_H1,
} from "@/components/ui/surface/platformPremiumPresentation";

export const TRAINING_PLAN_HEADER_SHELL = "flex flex-col gap-4 pt-1 sm:gap-5 sm:pt-0";

export const TRAINING_PLAN_HEADER_HEADING_BLOCK = PLATFORM_PAGE_HEADING_STACK;

export const TRAINING_PLAN_HEADER_TITLE = cn(
    PLATFORM_PAGE_TITLE_H1,
    "min-w-0 whitespace-normal break-words",
);

export const TRAINING_PLAN_HEADER_META = cn(
    NEXIA_PORTAL_GREETING_SUBTITLE,
    "text-xs leading-relaxed sm:text-sm",
);
