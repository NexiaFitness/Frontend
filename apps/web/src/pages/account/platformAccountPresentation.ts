/**
 * platformAccountPresentation.ts — Textos y clases de Mi cuenta (entrenador y admin).
 * Contexto: /dashboard/account en plataforma. Reutiliza glass, PLATFORM_* y NEXIA_PORTAL_*.
 * Notas de mantenimiento: el shell no lleva max-width; el padding lo pone DashboardShell.
 * @author Frontend Team
 * @since 2026-12-29
 */

import { cn } from "@/lib/utils";
import {
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_CARD_TITLE,
    NEXIA_PORTAL_PAGE_EYEBROW,
} from "@/components/athlete/account/athleteSettingsPresentation";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
} from "@/components/ui/surface/glassSurfacePresentation";
import {
    PLATFORM_FIELD_VALUE,
    PLATFORM_PAGE_HEADING_STACK,
    PLATFORM_PAGE_SHELL,
    PLATFORM_PAGE_TITLE_H1,
    PLATFORM_SECTION_LABEL,
} from "@/components/ui/surface/platformPremiumPresentation";

export const PLATFORM_ACCOUNT_COPY = {
    title: "Mi cuenta",
    subtitle: "Gestiona tu información personal y la seguridad de acceso",
    identityEyebrow: "Perfil",
    identityTitle: "Datos de perfil",
    identityDescription: "Nombre, apellidos y correo de esta cuenta",
    editProfile: "Editar perfil",
    editProfileHint: "Nombre, apellidos y correo",
    changePassword: "Cambiar contraseña",
    changePasswordHint: "Actualiza tu acceso de forma segura",
    settingsSection: "Ajustes",
    infoSection: "Información",
    sessionSection: "Sesión",
    logout: "Cerrar sesión",
    logoutHint: "Salir de este dispositivo",
    deleteAccount: "Eliminar cuenta",
    loading: "Cargando tu cuenta",
    loggingOut: "Cerrando sesión…",
    fieldFirstName: "Nombre",
    fieldLastName: "Apellidos",
    fieldEmail: "Correo electrónico",
    editTitle: "Editar perfil",
    editDescription: "Nombre, apellidos y correo",
    passwordTitle: "Cambiar contraseña",
    passwordDescription: "Mantén tu acceso seguro",
    cancel: "Cancelar",
    saveProfile: "Guardar cambios",
    savingProfile: "Guardando...",
    savePassword: "Actualizar contraseña",
    savingPassword: "Actualizando...",
    profileFormId: "platform-account-profile-form",
    passwordFormId: "platform-account-password-form",
    roleTrainer: "Cuenta entrenador",
    roleAdmin: "Administrador NEXIA",
} as const;

export const PLATFORM_ACCOUNT_PAGE = cn(PLATFORM_PAGE_SHELL, "relative pb-10 lg:pb-12");

export const PLATFORM_ACCOUNT_GLOW =
    "pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.12),transparent_70%)]";

export const PLATFORM_ACCOUNT_STACK = "relative space-y-6 lg:space-y-8";

export const PLATFORM_ACCOUNT_HEADING = PLATFORM_PAGE_HEADING_STACK;

export const PLATFORM_ACCOUNT_TITLE = PLATFORM_PAGE_TITLE_H1;

export const PLATFORM_ACCOUNT_SUBTITLE = "text-sm font-medium text-muted-foreground";

export const PLATFORM_ACCOUNT_GRID =
    "grid grid-cols-1 items-start gap-6 lg:grid-cols-2 lg:gap-8";

export const PLATFORM_ACCOUNT_COLUMN = "flex min-w-0 flex-col gap-6";

export const PLATFORM_ACCOUNT_HERO = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative space-y-5 p-4 pt-5 sm:p-5 sm:pt-6",
);

export const PLATFORM_ACCOUNT_HERO_ROW = "flex items-start gap-4";

export const PLATFORM_ACCOUNT_AVATAR = cn(
    "flex size-16 shrink-0 items-center justify-center rounded-2xl sm:size-20",
    "bg-gradient-to-br from-primary/25 via-primary/10 to-success/10",
    "ring-1 ring-primary/30 shadow-[0_8px_24px_-12px] shadow-primary/25",
);

export const PLATFORM_ACCOUNT_AVATAR_TEXT =
    "text-xl font-bold text-primary sm:text-2xl";

export const PLATFORM_ACCOUNT_HERO_BODY = "min-w-0 flex-1 space-y-1";

export const PLATFORM_ACCOUNT_EYEBROW = NEXIA_PORTAL_PAGE_EYEBROW;

export const PLATFORM_ACCOUNT_NAME = cn(NEXIA_PORTAL_CARD_TITLE, "truncate text-lg sm:text-xl");

export const PLATFORM_ACCOUNT_EMAIL = cn(
    NEXIA_PORTAL_CARD_DESCRIPTION,
    "truncate",
);

export const PLATFORM_ACCOUNT_META = "text-caption text-muted-foreground/80 sm:text-sm";

export const PLATFORM_ACCOUNT_FIELDS = "grid grid-cols-1 gap-4 sm:grid-cols-2";

export const PLATFORM_ACCOUNT_FIELD_SPAN = "sm:col-span-2";

export const PLATFORM_ACCOUNT_FIELD_LABEL = PLATFORM_SECTION_LABEL;

export const PLATFORM_ACCOUNT_FIELD_VALUE = PLATFORM_FIELD_VALUE;

export const PLATFORM_ACCOUNT_DELETE_WRAP = "pt-1 text-center lg:text-left";

export const PLATFORM_ACCOUNT_DELETE_LINK = cn(
    "min-h-touch text-sm font-medium text-destructive/80 underline-offset-4",
    "transition-colors hover:text-destructive hover:underline",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

export const PLATFORM_ACCOUNT_LOADING = cn(
    PLATFORM_ACCOUNT_PAGE,
    "space-y-6",
);

export const PLATFORM_ACCOUNT_LOADING_STATUS = "sr-only";

export const PLATFORM_ACCOUNT_SKELETON_TITLE = "h-8 w-40";

export const PLATFORM_ACCOUNT_SKELETON_SUBTITLE = "h-4 w-72 max-w-full";

export const PLATFORM_ACCOUNT_SKELETON_HERO = "min-h-[12rem]";

export const PLATFORM_ACCOUNT_SKELETON_SECTION = "min-h-[8.5rem]";

