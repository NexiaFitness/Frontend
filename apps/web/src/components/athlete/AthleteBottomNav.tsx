/**
 * AthleteBottomNav.tsx — Navegación inferior móvil portal atleta.
 * Contexto: portal atleta F0; alineado con navigationByRole ATHLETE_NAV (AG-2 agenda).
 * Reutiliza AppBottomNav para no duplicar el cromado de la barra.
 */

import React from "react";
import {
    CalendarDays,
    ClipboardList,
    LayoutDashboard,
    Play,
    User,
} from "lucide-react";
import { AppBottomNav } from "@/components/layout/AppBottomNav";

const NAV_ITEMS = [
    { to: "/dashboard", label: "Inicio", icon: LayoutDashboard, end: true },
    { to: "/dashboard/agenda", label: "Mi agenda", icon: CalendarDays, end: false },
    { to: "/dashboard/sessions", label: "Sesiones", icon: Play, end: false },
    { to: "/dashboard/my-plan", label: "Plan", icon: ClipboardList, end: false },
    { to: "/dashboard/account", label: "Cuenta", icon: User, end: false },
] as const;

export const AthleteBottomNav: React.FC = () => {
    return (
        <AppBottomNav
            items={[...NAV_ITEMS]}
            ariaLabel="Navegación principal atleta"
            touch="athlete"
            publishAthleteHeight
        />
    );
};
